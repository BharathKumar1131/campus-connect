import express from "express";
import {
  getComments,
  getCommentReplies,
  createComment,
  upvoteComment,
  downvoteComment,
  deleteComment,
} from "../controllers/commentController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Get all top-level comments for a meme (public)
router.get("/:memeId", getComments);

// Get replies for a specific comment (public)
router.get("/replies/:commentId", getCommentReplies);

// Create a comment or reply (auth required)
router.post("/:memeId", protect, createComment);

// Upvote a comment (auth required)
router.post("/upvote/:commentId", protect, upvoteComment);

// Downvote a comment (auth required)
router.post("/downvote/:commentId", protect, downvoteComment);

// Delete a comment (auth required, author/admin only)
router.delete("/:commentId", protect, deleteComment);

export default router;
