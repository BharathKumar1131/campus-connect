import { useState } from "react";
import { ChevronDown, ChevronUp, Trash2, Reply as ReplyIcon } from "lucide-react";
import { useAuthStore } from "../store/authStore";
import { useMemeCommentStore } from "../store/useMemeCommentStore";

const RedditCommentThread = ({ memeId, comments = [] }) => {
  const { authUser } = useAuthStore();
  const {
    replies,
    getReplies,
    createComment,
    upvoteComment,
    downvoteComment,
    deleteComment,
    userVotes,
  } = useMemeCommentStore();

  const [expandedComments, setExpandedComments] = useState({});
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState({});
  const [submittingReply, setSubmittingReply] = useState(null);
  const [topLevelComment, setTopLevelComment] = useState("");
  const [submittingTopLevel, setSubmittingTopLevel] = useState(false);

  const getInitials = (name) =>
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  const avatarColors = [
    "from-violet-500 to-indigo-500",
    "from-pink-500 to-rose-500",
    "from-emerald-500 to-teal-500",
    "from-amber-500 to-orange-500",
    "from-cyan-500 to-blue-500",
  ];

  const getColor = (id) =>
    avatarColors[(id?.charCodeAt(0) || 0) % avatarColors.length];

  const toggleCommentExpanded = (commentId) => {
    setExpandedComments((prev) => ({
      ...prev,
      [commentId]: !prev[commentId],
    }));

    if (!expandedComments[commentId] && !replies[commentId]) {
      getReplies(commentId);
    }
  };

  const handleReplySubmit = async (commentId) => {
    const text = replyText[commentId]?.trim();
    if (!text) return;

    try {
      setSubmittingReply(commentId);
      await createComment(memeId, text, commentId);
      setReplyText((prev) => ({ ...prev, [commentId]: "" }));
      // Auto expand to see the new reply
      if (!expandedComments[commentId]) {
        setExpandedComments((prev) => ({
          ...prev,
          [commentId]: true,
        }));
      }
    } catch (err) {
      console.error("Failed to post reply:", err);
    } finally {
      setSubmittingReply(null);
    }
  };

  const handleTopLevelCommentSubmit = async () => {
    const text = topLevelComment.trim();
    if (!text) return;

    try {
      setSubmittingTopLevel(true);
      await createComment(memeId, text, null);
      setTopLevelComment("");
    } catch (err) {
      console.error("Failed to post comment:", err);
    } finally {
      setSubmittingTopLevel(false);
    }
  };

  const CommentItem = ({ comment, isReply = false, parentCommentId = null }) => {
    if (!comment) return null;

    const upvoteData = userVotes[comment._id] || {};
    const voteScore = (comment.votes?.length || 0) - (comment.downvotes?.length || 0);

    return (
      <div className="border-l-2 border-gray-200 dark:border-gray-700 pl-4 py-3 space-y-2">
        {/* Comment Header */}
        <div className="flex items-center gap-2">
          <div
            className={`w-8 h-8 rounded-full bg-gradient-to-br ${getColor(
              comment.author?._id || ""
            )} flex items-center justify-center text-white font-bold text-xs flex-shrink-0`}
          >
            {getInitials(comment.author?.name || "?")}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm text-gray-900 dark:text-white">
              {comment.author?.name || "Unknown"}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {comment.author?.role && (
                <span className="capitalize">{comment.author.role} • </span>
              )}
              {new Date(comment.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Comment Content */}
        <p className="text-sm text-gray-700 dark:text-gray-300 break-words">
          {comment.content}
        </p>

        {/* Vote and Action Buttons */}
        <div className="flex items-center gap-3 mt-2 text-xs">
          {/* Upvote Button */}
          <button
            onClick={() => upvoteComment(comment._id, memeId, isReply, parentCommentId)}
            className={`flex items-center gap-1 px-2 py-1 rounded transition ${
              upvoteData.upvoted
                ? "text-blue-600 bg-blue-50 dark:bg-blue-900/20"
                : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
            }`}
          >
            <ChevronUp size={14} />
            <span>{voteScore}</span>
          </button>

          {/* Downvote Button */}
          <button
            onClick={() => downvoteComment(comment._id, memeId, isReply, parentCommentId)}
            className={`flex items-center gap-1 px-2 py-1 rounded transition ${
              upvoteData.downvoted
                ? "text-red-600 bg-red-50 dark:bg-red-900/20"
                : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
            }`}
          >
            <ChevronDown size={14} />
          </button>

          {/* Divider */}
          <div className="w-px h-4 bg-gray-300 dark:bg-gray-600" />

          {/* Reply Button */}
          {authUser && (
            <button
              onClick={() =>
                setReplyingTo(replyingTo === comment._id ? null : comment._id)
              }
              className="flex items-center gap-1 px-2 py-1 rounded text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
            >
              <ReplyIcon size={14} />
              Reply
            </button>
          )}

          {/* Delete Button */}
          {(authUser?._id === comment.author?._id || authUser?.role === "admin") && (
            <button
              onClick={() => deleteComment(memeId, comment._id, isReply, parentCommentId)}
              className="flex items-center gap-1 px-2 py-1 rounded text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition ml-auto"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>

        {/* Reply Input */}
        {replyingTo === comment._id && authUser && (
          <div className="flex gap-2 mt-3">
            <input
              type="text"
              value={replyText[comment._id] || ""}
              onChange={(e) =>
                setReplyText((prev) => ({
                  ...prev,
                  [comment._id]: e.target.value,
                }))
              }
              placeholder="Write a reply..."
              className="flex-1 bg-gray-50 dark:bg-gray-900 rounded-lg px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={() => handleReplySubmit(comment._id)}
              disabled={submittingReply === comment._id || !replyText[comment._id]?.trim()}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Reply
            </button>
            <button
              onClick={() => setReplyingTo(null)}
              className="px-3 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-sm transition"
            >
              Cancel
            </button>
          </div>
        )}

        {/* Nested Replies */}
        {!isReply && replies[comment._id] && expandedComments[comment._id] && (
          <div className="mt-3 space-y-2">
            {replies[comment._id]
              .filter(Boolean)
              .map((reply) => (
                <CommentItem
                  key={reply._id}
                  comment={reply}
                  isReply={true}
                  parentCommentId={comment._id}
                />
              ))}
          </div>
        )}

        {/* Show Replies Button */}
        {!isReply && replies[comment._id]?.length > 0 && (
          <button
            onClick={() => toggleCommentExpanded(comment._id)}
            className="text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400 font-medium mt-2 flex items-center gap-1"
          >
            {expandedComments[comment._id] ? (
              <>
                <ChevronUp size={12} /> Hide {replies[comment._id].length} replies
              </>
            ) : (
              <>
                <ChevronDown size={12} /> Show {replies[comment._id].length} replies
              </>
            )}
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Top-level Comment Input - Only for authenticated users */}
      {authUser && (
        <div className="flex gap-2 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
          <div
            className={`w-8 h-8 rounded-full bg-gradient-to-br ${getColor(
              authUser._id
            )} flex items-center justify-center text-white font-bold text-xs flex-shrink-0`}
          >
            {getInitials(authUser.name || "?")}
          </div>
          <div className="flex-1 flex flex-col gap-2">
            <input
              type="text"
              value={topLevelComment}
              onChange={(e) => setTopLevelComment(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleTopLevelCommentSubmit();
                }
              }}
              placeholder="What are your thoughts? Press Enter to post..."
              className="w-full bg-white dark:bg-gray-800 rounded px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setTopLevelComment("")}
                className="px-3 py-1 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800 rounded transition"
              >
                Cancel
              </button>
              <button
                onClick={handleTopLevelCommentSubmit}
                disabled={submittingTopLevel || !topLevelComment.trim()}
                className="px-4 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submittingTopLevel ? "Posting..." : "Comment"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Comments List */}
      <div className="space-y-2">
        {comments && comments.filter(Boolean).length > 0 ? (
          comments.filter(Boolean).map((comment) => (
            <CommentItem key={comment._id} comment={comment} />
          ))
        ) : (
          <p className="text-sm text-gray-400 text-center py-4">No comments yet. {authUser ? "Be the first to comment!" : "Sign in to comment."}</p>
        )}
      </div>
    </div>
  );
};

export default RedditCommentThread;
