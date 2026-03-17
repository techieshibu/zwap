import { Router } from "express";
import { db, conversationsTable, messagesTable, listingsTable, usersTable } from "@workspace/db";
import { eq, and, or, sql, desc } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../lib/auth.js";

const router = Router();

// Get all conversations for current user
router.get("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;

    const convs = await db
      .select({
        conv: conversationsTable,
        listing: listingsTable,
        buyer: usersTable,
      })
      .from(conversationsTable)
      .leftJoin(listingsTable, eq(conversationsTable.listingId, listingsTable.id))
      .leftJoin(usersTable, eq(conversationsTable.buyerId, usersTable.id))
      .where(or(eq(conversationsTable.buyerId, userId), eq(conversationsTable.sellerId, userId)))
      .orderBy(desc(conversationsTable.createdAt));

    // Get seller info for each conversation
    const sellerIds = [...new Set(convs.map(c => c.conv.sellerId))];
    const sellers = sellerIds.length > 0
      ? await db.select().from(usersTable).where(
          sql`${usersTable.id} = ANY(${sellerIds})`
        )
      : [];
    const sellerMap = new Map(sellers.map(s => [s.id, s]));

    // Get last messages
    const convIds = convs.map(c => c.conv.id);
    const lastMessages = convIds.length > 0
      ? await db.select().from(messagesTable)
          .where(sql`${messagesTable.conversationId} = ANY(${convIds})`)
          .orderBy(desc(messagesTable.createdAt))
      : [];

    const lastMsgMap = new Map<number, typeof lastMessages[0]>();
    for (const msg of lastMessages) {
      if (!lastMsgMap.has(msg.conversationId)) {
        lastMsgMap.set(msg.conversationId, msg);
      }
    }

    const result = convs.map(({ conv, listing, buyer }) => {
      const seller = sellerMap.get(conv.sellerId);
      const lastMsg = lastMsgMap.get(conv.id);
      return {
        id: conv.id,
        listingId: conv.listingId,
        listingTitle: listing?.title || "Unknown listing",
        listingImageUrl: listing?.imageUrl || null,
        buyerId: conv.buyerId,
        buyerName: buyer?.name || "Unknown",
        sellerId: conv.sellerId,
        sellerName: seller?.name || "Unknown",
        lastMessage: lastMsg?.content || null,
        lastMessageAt: lastMsg?.createdAt || null,
        unreadCount: 0,
        createdAt: conv.createdAt,
      };
    });

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get messages in a conversation
router.get("/:id/messages", requireAuth, async (req: AuthRequest, res) => {
  try {
    const convId = parseInt(req.params.id);
    const userId = req.userId!;

    const [conv] = await db.select().from(conversationsTable).where(eq(conversationsTable.id, convId)).limit(1);
    if (!conv) {
      res.status(404).json({ error: "Conversation not found" });
      return;
    }
    if (conv.buyerId !== userId && conv.sellerId !== userId) {
      res.status(403).json({ error: "Not authorized" });
      return;
    }

    const messages = await db
      .select({ msg: messagesTable, sender: usersTable })
      .from(messagesTable)
      .leftJoin(usersTable, eq(messagesTable.senderId, usersTable.id))
      .where(eq(messagesTable.conversationId, convId))
      .orderBy(messagesTable.createdAt);

    res.json(messages.map(({ msg, sender }) => ({
      id: msg.id,
      conversationId: msg.conversationId,
      senderId: msg.senderId,
      senderName: sender?.name || "Unknown",
      content: msg.content,
      createdAt: msg.createdAt,
    })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Send message
router.post("/:id/messages", requireAuth, async (req: AuthRequest, res) => {
  try {
    const convId = parseInt(req.params.id);
    const userId = req.userId!;
    const { content } = req.body;

    if (!content?.trim()) {
      res.status(400).json({ error: "Message content is required" });
      return;
    }

    const [conv] = await db.select().from(conversationsTable).where(eq(conversationsTable.id, convId)).limit(1);
    if (!conv) {
      res.status(404).json({ error: "Conversation not found" });
      return;
    }
    if (conv.buyerId !== userId && conv.sellerId !== userId) {
      res.status(403).json({ error: "Not authorized" });
      return;
    }

    const [msg] = await db.insert(messagesTable).values({
      conversationId: convId,
      senderId: userId,
      content: content.trim(),
    }).returning();

    const [sender] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);

    res.status(201).json({
      id: msg.id,
      conversationId: msg.conversationId,
      senderId: msg.senderId,
      senderName: sender?.name || "Unknown",
      content: msg.content,
      createdAt: msg.createdAt,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
