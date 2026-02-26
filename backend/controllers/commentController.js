import Comment from "../models/Comment.js";
import User from "../models/User.js";

// Get all top-level comments for a meme (with replies nested)
export const getComments = async (req, res) => {
  try {
    const { memeId } = req.params;

    // Get only top-level comments (no parentComment)
    const topLevelComments = await Comment.find({ 
      meme: memeId,
      parentComment: null 
    })
      .populate("author", "name role avatar")
      .sort({ createdAt: -1 })
      .exec();

    res.status(200).json({ comments: topLevelComments });
  } catch (err) {
    console.error("❌ getComments error:", err);
    res.status(500).json({ message: "Failed to fetch comments" });
  }
};

// Get replies for a specific comment
export const getCommentReplies = async (req, res) => {
  try {
    const { commentId } = req.params;

    const replies = await Comment.find({ parentComment: commentId })
      .populate("author", "name role avatar")
      .sort({ createdAt: 1 })
      .exec();

    res.status(200).json({ replies });
  } catch (err) {
    console.error("❌ getCommentReplies error:", err);
    res.status(500).json({ message: "Failed to fetch replies" });
  }
};

// Create a comment or reply
export const createComment = async (req, res) => {
  try {
    const userId = req.user._id;
    const { memeId } = req.params;
    const { content, parentCommentId } = req.body;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!content || !content.trim()) {
      return res.status(400).json({ message: "Comment cannot be empty" });
    }

    if (content.length > 500) {
      return res.status(400).json({ message: "Comment must be 500 characters or less" });
    }

    const comment = new Comment({
      meme: memeId,
      author: userId,
      content: content.trim(),
      parentComment: parentCommentId || null,
    });

    await comment.save();
    await comment.populate("author", "name role avatar");

    res.status(201).json({ comment });
  } catch (err) {
    console.error("❌ createComment error:", err);
    res.status(500).json({ message: "Failed to create comment" });
  }
};

// Upvote a comment
export const upvoteComment = async (req, res) => {
  try {
    const userId = req.user._id;
    const { commentId } = req.params;

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    // Remove from downvotes if exists
    comment.downvotes = comment.downvotes.filter(id => id.toString() !== userId.toString());

    // Toggle upvote
    const hasUpvoted = comment.votes.some(id => id.toString() === userId.toString());
    if (hasUpvoted) {
      comment.votes = comment.votes.filter(id => id.toString() !== userId.toString());
    } else {
      comment.votes.push(userId);
    }

    await comment.save();

    res.status(200).json({ 
      votes: comment.votes.length,
      downvotes: comment.downvotes.length,
      hasUpvoted: !hasUpvoted
    });
  } catch (err) {
    console.error("❌ upvoteComment error:", err);
    res.status(500).json({ message: "Failed to upvote comment" });
  }
};

// Downvote a comment
export const downvoteComment = async (req, res) => {
  try {
    const userId = req.user._id;
    const { commentId } = req.params;

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    // Remove from upvotes if exists
    comment.votes = comment.votes.filter(id => id.toString() !== userId.toString());

    // Toggle downvote
    const hasDownvoted = comment.downvotes.some(id => id.toString() === userId.toString());
    if (hasDownvoted) {
      comment.downvotes = comment.downvotes.filter(id => id.toString() !== userId.toString());
    } else {
      comment.downvotes.push(userId);
    }

    await comment.save();

    res.status(200).json({ 
      votes: comment.votes.length,
      downvotes: comment.downvotes.length,
      hasDownvoted: !hasDownvoted
    });
  } catch (err) {
    console.error("❌ downvoteComment error:", err);
    res.status(500).json({ message: "Failed to downvote comment" });
  }
};

// Delete a comment (author or admin only)
export const deleteComment = async (req, res) => {
  try {
    const userId = req.user._id;
    const { commentId } = req.params;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    // Check if user is author or admin
    if (comment.author.toString() !== userId.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized to delete this comment" });
    }

    // Also delete all replies to this comment
    await Comment.deleteMany({ parentComment: commentId });
    await Comment.findByIdAndDelete(commentId);

    res.status(200).json({ message: "Comment deleted" });
  } catch (err) {
    console.error("❌ deleteComment error:", err);
    res.status(500).json({ message: "Failed to delete comment" });
  }
};

