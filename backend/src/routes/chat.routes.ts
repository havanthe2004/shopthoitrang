import { Router } from "express";
import { ChatController } from "../controllers/ChatController";
import { verifyToken } from "../middlewares/auth.middleware";
import { verifyAdminToken } from "../middlewares/adminAuth.middleware";

const router = Router();

router.get("/conversations", verifyAdminToken, ChatController.getConversations);

router.get("/conversations/:conversationId/messages", ChatController.getMessages);

router.get("/my-conversation", verifyToken, ChatController.getOrCreateUserConversation);

router.patch("/conversations/:conversationId/mode", ChatController.switchChatMode);

router.patch("/conversations/:conversationId/read", ChatController.markAsRead);

export default router;
