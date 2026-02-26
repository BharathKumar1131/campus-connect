import express from "express";
import { getFriends, getMessages } from "../controllers/messageController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/friends", protect, getFriends);    // My friends list with preview
router.get("/:userId", protect, getMessages);   // Chat history with a friend

export default router;
