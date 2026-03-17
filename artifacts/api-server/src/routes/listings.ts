import { Router } from "express";
import { db, listingsTable, usersTable, wishlistTable } from "@workspace/db";
import { eq, and, ilike, or, sql } from "drizzle-orm";
import { requireAuth, optionalAuth, AuthRequest } from "../lib/auth.js";
import { upload } from "../lib/upload.js";

const router = Router();

function formatListing(listing: any, seller: any, wishlisted: boolean) {
  const imageUrls: string[] = listing.imageUrls || (listing.imageUrl ? [listing.imageUrl] : []);
  return {
    id: listing.id,
    title: listing.title,
    description: listing.description,
    price: parseFloat(listing.price),
    category: listing.category,
    type: listing.type,
    imageUrl: imageUrls[0] || null,
    imageUrls: imageUrls.length > 0 ? imageUrls : null,
    whatsapp: listing.whatsapp || null,
    sellerId: listing.sellerId,
    sellerName: seller?.name || "Unknown",
    sellerCollege: seller?.college || null,
    isWishlisted: wishlisted,
    createdAt: listing.createdAt,
  };
}

router.get("/", optionalAuth, async (req: AuthRequest, res) => {
  try {
    const { search, category, type } = req.query as Record<string, string>;
    let query = db
      .select({ listing: listingsTable, seller: usersTable })
      .from(listingsTable)
      .leftJoin(usersTable, eq(listingsTable.sellerId, usersTable.id))
      .$dynamic();

    const conditions: any[] = [];
    if (search) {
      conditions.push(
        or(
          ilike(listingsTable.title, `%${search}%`),
          ilike(listingsTable.description, `%${search}%`)
        )
      );
    }
    if (category && category !== "All") {
      conditions.push(eq(listingsTable.category, category));
    }
    if (type && type !== "all") {
      conditions.push(eq(listingsTable.type, type));
    }
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const rows = await query.orderBy(sql`${listingsTable.createdAt} DESC`);

    let wishlistedIds = new Set<number>();
    if (req.userId) {
      const wl = await db.select({ listingId: wishlistTable.listingId })
        .from(wishlistTable)
        .where(eq(wishlistTable.userId, req.userId));
      wishlistedIds = new Set(wl.map(w => w.listingId));
    }

    const listings = rows.map(r => formatListing(r.listing, r.seller, wishlistedIds.has(r.listing.id)));
    res.json(listings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", requireAuth, upload.array("images", 5), async (req: AuthRequest, res) => {
  try {
    const { title, description, price, category, type, whatsapp } = req.body;
    if (!title || !description || !price || !category || !type) {
      res.status(400).json({ error: "All fields are required" });
      return;
    }

    const files = req.files as Express.Multer.File[] || [];
    const imageUrls = files.map(f => `/api/uploads/${f.filename}`);

    const [listing] = await db.insert(listingsTable).values({
      title,
      description,
      price,
      category,
      type,
      imageUrl: imageUrls[0] || null,
      imageUrls: imageUrls.length > 0 ? imageUrls : null,
      whatsapp: whatsapp || null,
      sellerId: req.userId!,
    } as any).returning();

    const [seller] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!)).limit(1);
    res.status(201).json(formatListing(listing, seller, false));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", optionalAuth, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const [row] = await db
      .select({ listing: listingsTable, seller: usersTable })
      .from(listingsTable)
      .leftJoin(usersTable, eq(listingsTable.sellerId, usersTable.id))
      .where(eq(listingsTable.id, id))
      .limit(1);

    if (!row) {
      res.status(404).json({ error: "Listing not found" });
      return;
    }

    let wishlisted = false;
    if (req.userId) {
      const [wl] = await db.select()
        .from(wishlistTable)
        .where(and(eq(wishlistTable.userId, req.userId), eq(wishlistTable.listingId, id)))
        .limit(1);
      wishlisted = !!wl;
    }

    res.json(formatListing(row.listing, row.seller, wishlisted));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/:id", requireAuth, upload.array("images", 5), async (req: AuthRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const [existing] = await db.select().from(listingsTable).where(eq(listingsTable.id, id)).limit(1);
    if (!existing) {
      res.status(404).json({ error: "Listing not found" });
      return;
    }
    if (existing.sellerId !== req.userId) {
      res.status(403).json({ error: "Not authorized" });
      return;
    }

    const { title, description, price, category, type } = req.body;
    const files = req.files as Express.Multer.File[] || [];

    const updateData: any = {};
    if (title) updateData.title = title;
    if (description) updateData.description = description;
    if (price) updateData.price = price;
    if (category) updateData.category = category;
    if (type) updateData.type = type;

    if (files.length > 0) {
      const imageUrls = files.map(f => `/api/uploads/${f.filename}`);
      updateData.imageUrl = imageUrls[0];
      updateData.imageUrls = imageUrls;
    }

    const [updated] = await db.update(listingsTable).set(updateData).where(eq(listingsTable.id, id)).returning();
    const [seller] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!)).limit(1);
    res.json(formatListing(updated, seller, false));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const [existing] = await db.select().from(listingsTable).where(eq(listingsTable.id, id)).limit(1);
    if (!existing) {
      res.status(404).json({ error: "Listing not found" });
      return;
    }
    if (existing.sellerId !== req.userId) {
      res.status(403).json({ error: "Not authorized" });
      return;
    }
    await db.delete(listingsTable).where(eq(listingsTable.id, id));
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Wishlist
router.get("/wishlist/mine", requireAuth, async (req: AuthRequest, res) => {
  try {
    const rows = await db
      .select({ listing: listingsTable, seller: usersTable })
      .from(wishlistTable)
      .leftJoin(listingsTable, eq(wishlistTable.listingId, listingsTable.id))
      .leftJoin(usersTable, eq(listingsTable.sellerId, usersTable.id))
      .where(eq(wishlistTable.userId, req.userId!));

    const listings = rows
      .filter(r => r.listing)
      .map(r => formatListing(r.listing, r.seller, true));
    res.json(listings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:listingId/wishlist", requireAuth, async (req: AuthRequest, res) => {
  try {
    const listingId = parseInt(req.params.listingId);
    const [existing] = await db.select()
      .from(wishlistTable)
      .where(and(eq(wishlistTable.userId, req.userId!), eq(wishlistTable.listingId, listingId)))
      .limit(1);
    if (!existing) {
      await db.insert(wishlistTable).values({ userId: req.userId!, listingId });
    }
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:listingId/wishlist", requireAuth, async (req: AuthRequest, res) => {
  try {
    const listingId = parseInt(req.params.listingId);
    await db.delete(wishlistTable)
      .where(and(eq(wishlistTable.userId, req.userId!), eq(wishlistTable.listingId, listingId)));
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
