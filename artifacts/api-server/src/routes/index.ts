import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import listingsRouter from "./listings.js";
import conversationsRouter from "./conversations.js";
import startConversationRouter from "./start-conversation.js";
import wishlistRouter from "./wishlist.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/listings", listingsRouter);
router.use("/conversations", conversationsRouter);
router.use("/listings/:listingId/start-conversation", startConversationRouter);
router.use("/wishlist", wishlistRouter);

export default router;
