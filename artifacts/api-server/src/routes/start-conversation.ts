import { Router } from "express";
import { db, conversationsTable, listingsTable, usersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../lib/auth.js";

const router = Router({ mergeParams: true });

router.post("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const listingId = parseInt(req.params.listingId);
    const buyerId = req.userId!;

    const [listing] = await db.select().from(listingsTable).where(eq(listingsTable.id, listingId)).limit(1);
    if (!listing) {
      res.status(404).json({ error: "Listing not found" });
      return;
    }

    if (listing.sellerId === buyerId) {
      res.status(400).json({ error: "You cannot message yourself about your own listing" });
      return;
    }

    // Find or create conversation
    const [existing] = await db.select().from(conversationsTable)
      .where(and(eq(conversationsTable.listingId, listingId), eq(conversationsTable.buyerId, buyerId)))
      .limit(1);

    if (existing) {
      const [seller] = await db.select().from(usersTable).where(eq(usersTable.id, existing.sellerId)).limit(1);
      const [buyer] = await db.select().from(usersTable).where(eq(usersTable.id, existing.buyerId)).limit(1);
      res.json({
        id: existing.id,
        listingId: existing.listingId,
        listingTitle: listing.title,
        listingImageUrl: listing.imageUrl || null,
        buyerId: existing.buyerId,
        buyerName: buyer?.name || "Unknown",
        sellerId: existing.sellerId,
        sellerName: seller?.name || "Unknown",
        lastMessage: null,
        lastMessageAt: null,
        unreadCount: 0,
        createdAt: existing.createdAt,
      });
      return;
    }

    const [conv] = await db.insert(conversationsTable).values({
      listingId,
      buyerId,
      sellerId: listing.sellerId,
    }).returning();

    const [seller] = await db.select().from(usersTable).where(eq(usersTable.id, listing.sellerId)).limit(1);
    const [buyer] = await db.select().from(usersTable).where(eq(usersTable.id, buyerId)).limit(1);

    res.json({
      id: conv.id,
      listingId: conv.listingId,
      listingTitle: listing.title,
      listingImageUrl: listing.imageUrl || null,
      buyerId: conv.buyerId,
      buyerName: buyer?.name || "Unknown",
      sellerId: conv.sellerId,
      sellerName: seller?.name || "Unknown",
      lastMessage: null,
      lastMessageAt: null,
      unreadCount: 0,
      createdAt: conv.createdAt,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
