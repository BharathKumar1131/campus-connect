import Meme from "../models/Meme.js";
import User from "../models/User.js";
import { uploadFile, deleteFile } from "../utils/fileStorage.js";

// Get all memes (public feed)
export const getMemes = async (req, res) => {
  try {
    const memes = await Meme.find()
      .populate("author", "name role gradYear department avatar")
      .populate("likes", "name") // Include liker info if needed
      .sort({ createdAt: -1 })
      .exec();

    res.status(200).json(memes);
  } catch (err) {
    console.error("❌ getMemes error:", err);
    res.status(500).json({ message: "Failed to fetch memes" });
  }
};

// Create a new meme (students & alumni only)
export const createMeme = async (req, res) => {
  try {
    const userId = req.user._id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Check user role
    const user = await User.findById(userId);
    if (!user || (user.role !== "student" && user.role !== "alumni")) {
      return res
        .status(403)
        .json({ message: "Only students and alumni can post memes" });
    }

    const { caption } = req.body;
    let mediaUrl = "";
    let mediaType = "";
    let public_id = "";

    // Upload media if provided
    if (req.file) {
      try {
        const uploadRes = await uploadFile(req.file, "memes");
        mediaUrl = uploadRes.secure_url;
        mediaType = req.file.mimetype; // already e.g. "image/jpeg" or "video/mp4"
        public_id = uploadRes.public_id;
      } catch (uploadErr) {
        console.error("❌ File upload error:", uploadErr);
        return res.status(400).json({ message: uploadErr.message || "Failed to upload media" });
      }
    }

    // Create meme
    const meme = new Meme({
      author: userId,
      caption: caption?.trim() || "",
      mediaUrl,
      mediaType,
      public_id,
      likes: [],
    });

    await meme.save();
    await meme.populate("author", "name role gradYear department avatar");

    res.status(201).json(meme);
  } catch (err) {
    console.error("❌ createMeme error:", err);
    res.status(500).json({ message: "Failed to create meme" });
  }
};

// Like/Unlike a meme
export const likeMeme = async (req, res) => {
  try {
    const userId = req.user._id;
    const { memeId } = req.params;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const meme = await Meme.findById(memeId);
    if (!meme) {
      return res.status(404).json({ message: "Meme not found" });
    }

    const likeIndex = meme.likes.indexOf(userId);
    if (likeIndex > -1) {
      // Unlike
      meme.likes.splice(likeIndex, 1);
    } else {
      // Like
      meme.likes.push(userId);
    }

    await meme.save();
    await meme.populate("author", "name role gradYear department avatar");

    res.status(200).json(meme);
  } catch (err) {
    console.error("❌ likeMeme error:", err);
    res.status(500).json({ message: "Failed to like meme" });
  }
};

// Delete a meme (author only)
export const deleteMeme = async (req, res) => {
  try {
    const userId = req.user._id;
    const { memeId } = req.params;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const meme = await Meme.findById(memeId);
    if (!meme) {
      return res.status(404).json({ message: "Meme not found" });
    }

    if (meme.author.toString() !== userId.toString()) {
      return res.status(403).json({ message: "Not authorized to delete" });
    }

    // Delete local file if it exists
    if (meme.public_id) {
      await deleteFile(meme.public_id);
    }

    await Meme.findByIdAndDelete(memeId);

    res.status(200).json({ message: "Meme deleted" });
  } catch (err) {
    console.error("❌ deleteMeme error:", err);
    res.status(500).json({ message: "Failed to delete meme" });
  }
};
