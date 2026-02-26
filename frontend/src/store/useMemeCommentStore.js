import { create } from "zustand";
import axios from "../lib/axios";

export const useMemeCommentStore = create((set) => ({
  comments: {},
  replies: {},
  userVotes: {},
  isLoading: false,
  error: null,

  getComments: async (memeId) => {
    set({ isLoading: true, error: null });
    try {
      const response = await axios.get(`/comments/${memeId}`);
      set((state) => ({
        comments: {
          ...state.comments,
          [memeId]: response.data.comments,
        },
        isLoading: false,
      }));
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to fetch comments",
        isLoading: false,
      });
    }
  },

  getReplies: async (commentId) => {
    try {
      const response = await axios.get(`/comments/replies/${commentId}`);
      set((state) => ({
        replies: {
          ...state.replies,
          [commentId]: response.data.replies,
        },
      }));
    } catch (error) {
      console.error("Failed to fetch replies:", error);
    }
  },

  createComment: async (memeId, content, parentCommentId = null) => {
    set({ isLoading: true, error: null });
    try {
      const response = await axios.post(`/comments/${memeId}`, { 
        content,
        parentCommentId 
      });
      const newComment = response.data.comment;

      if (parentCommentId) {
        // Add to replies
        set((state) => ({
          replies: {
            ...state.replies,
            [parentCommentId]: [...(state.replies[parentCommentId] || []), newComment],
          },
          isLoading: false,
        }));
      } else {
        // Add to top-level comments
        set((state) => ({
          comments: {
            ...state.comments,
            [memeId]: [...(state.comments[memeId] || []), newComment],
          },
          isLoading: false,
        }));
      }
      return newComment;
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to create comment",
        isLoading: false,
      });
      throw error;
    }
  },

  upvoteComment: async (commentId, memeId, isReply = false, parentCommentId = null) => {
    try {
      const response = await axios.post(`/comments/upvote/${commentId}`);
      
      set((state) => ({
        userVotes: {
          ...state.userVotes,
          [commentId]: {
            upvoted: response.data.hasUpvoted,
            downvoted: false,
            votes: response.data.votes,
            downvotes: response.data.downvotes,
          },
        },
      }));

      // Update comment in appropriate list
      if (isReply && parentCommentId) {
        set((state) => ({
          replies: {
            ...state.replies,
            [parentCommentId]: state.replies[parentCommentId]?.map((r) =>
              r._id === commentId
                ? { ...r, votes: response.data.votes, downvotes: response.data.downvotes }
                : r
            ) || [],
          },
        }));
      } else {
        set((state) => ({
          comments: {
            ...state.comments,
            [memeId]: state.comments[memeId]?.map((c) =>
              c._id === commentId
                ? { ...c, votes: response.data.votes, downvotes: response.data.downvotes }
                : c
            ) || [],
          },
        }));
      }
    } catch (error) {
      console.error("Failed to upvote:", error);
    }
  },

  downvoteComment: async (commentId, memeId, isReply = false, parentCommentId = null) => {
    try {
      const response = await axios.post(`/comments/downvote/${commentId}`);
      
      set((state) => ({
        userVotes: {
          ...state.userVotes,
          [commentId]: {
            upvoted: false,
            downvoted: response.data.hasDownvoted,
            votes: response.data.votes,
            downvotes: response.data.downvotes,
          },
        },
      }));

      // Update comment in appropriate list
      if (isReply && parentCommentId) {
        set((state) => ({
          replies: {
            ...state.replies,
            [parentCommentId]: state.replies[parentCommentId]?.map((r) =>
              r._id === commentId
                ? { ...r, votes: response.data.votes, downvotes: response.data.downvotes }
                : r
            ) || [],
          },
        }));
      } else {
        set((state) => ({
          comments: {
            ...state.comments,
            [memeId]: state.comments[memeId]?.map((c) =>
              c._id === commentId
                ? { ...c, votes: response.data.votes, downvotes: response.data.downvotes }
                : c
            ) || [],
          },
        }));
      }
    } catch (error) {
      console.error("Failed to downvote:", error);
    }
  },

  deleteComment: async (memeId, commentId, isReply = false, parentCommentId = null) => {
    set({ isLoading: true, error: null });
    try {
      await axios.delete(`/comments/${commentId}`);

      if (isReply && parentCommentId) {
        set((state) => ({
          replies: {
            ...state.replies,
            [parentCommentId]: state.replies[parentCommentId]?.filter((r) => r._id !== commentId) || [],
          },
          isLoading: false,
        }));
      } else {
        set((state) => ({
          comments: {
            ...state.comments,
            [memeId]: state.comments[memeId]?.filter((c) => c._id !== commentId) || [],
          },
          isLoading: false,
        }));
      }
    } catch (error) {
      set({
        error: error.response?.data?.message || "Failed to delete comment",
        isLoading: false,
      });
      throw error;
    }
  },

  clearComments: (memeId) => {
    set((state) => ({
      comments: {
        ...state.comments,
        [memeId]: [],
      },
    }));
  },
}));
