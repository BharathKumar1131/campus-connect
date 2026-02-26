import express from "express";
import {
  getMemes,
  createMeme,
  likeMeme,
  deleteMeme,
} from "../controllers/memeController.js";
import { protect } from "../middleware/authMiddleware.js";
import uploadMiddleware from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Get all memes (public)
router.get("/", getMemes);

// Create meme (auth req, students/alumni only)
router.post("/", protect, uploadMiddleware.single("media"), createMeme);

// Like/unlike meme
router.post("/:memeId/like", protect, likeMeme);

// Delete meme (auth req, author only)
router.delete("/:memeId", protect, deleteMeme);

export default router;
