import { Router } from "express";
import { db, listingsTable, usersTable, wishlistTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../lib/auth.js";

const router = Router();

function formatListing(listing: any, seller: any) {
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
    sellerId: listing.sellerId,
    sellerName: seller?.name || "Unknown",
    sellerCollege: seller?.college || null,
    isWishlisted: true,
    createdAt: listing.createdAt,
  };
}

router.get("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const rows = await db
      .select({ listing: listingsTable, seller: usersTable })
      .from(wishlistTable)
      .leftJoin(listingsTable, eq(wishlistTable.listingId, listingsTable.id))
      .leftJoin(usersTable, eq(listingsTable.sellerId, usersTable.id))
      .where(eq(wishlistTable.userId, req.userId!));

    const listings = rows
      .filter(r => r.listing)
      .map(r => formatListing(r.listing, r.seller));
    res.json(listings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:listingId", requireAuth, async (req: AuthRequest, res) => {
  try {
    const listingId = parseInt(req.params.listingId);
    await db.insert(wishlistTable)
      .values({ userId: req.userId!, listingId })
      .onConflictDoNothing();
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:listingId", requireAuth, async (req: AuthRequest, res) => {
  try {
    const listingId = parseInt(req.params.listingId);
    await db.delete(wishlistTable)
      .where(sql`${wishlistTable.userId} = ${req.userId} AND ${wishlistTable.listingId} = ${listingId}`);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
