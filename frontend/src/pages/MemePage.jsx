import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { Heart, Upload, ImageIcon } from "lucide-react";
import useMemeStore from "../store/useMemeStore";
import { useMemeCommentStore } from "../store/useMemeCommentStore";
import RedditCommentThread from "../components/RedditCommentThread";
import axiosInstance from "../lib/axios";

const MemePage = () => {
  const { authUser } = useAuthStore();
  const navigate = useNavigate();
  const { memes, getMemes, createMeme, likeMeme, isLoading: memesLoading } = useMemeStore();
  const { comments, getComments } = useMemeCommentStore();

  const [activeTab, setActiveTab] = useState("feed");
  const [memeFile, setMemeFile] = useState(null);
  const [memePreview, setMemePreview] = useState(null);
  const [memeCaption, setMemeCaption] = useState("");
  const [isPosting, setIsPosting] = useState(false);
  const fileInputRef = useRef(null);

  // Redirect admin and officer users away from meme page
  useEffect(() => {
    if (authUser?.role === "admin" || authUser?.role === "officer") {
      navigate("/");
    }
  }, [authUser, navigate]);

  useEffect(() => {
    getMemes();
  }, [getMemes]);

  // Fetch comments for each meme when feed is active
  useEffect(() => {
    if (activeTab === "feed" && memes?.length > 0) {
      memes.forEach((meme) => {
        getComments(meme._id);
      });
    }
  }, [activeTab, memes?.length, memes, getComments]);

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

  // Get full media URL
  const getMediaUrl = (mediaUrl) => {
    if (!mediaUrl) return "";
    if (mediaUrl.startsWith("http")) return mediaUrl;
    return `${axiosInstance.defaults.baseURL}${mediaUrl}`;
  };

  const isStudentOrAlumni = authUser?.role === "student" || authUser?.role === "alumni";


  const handlePostMeme = async () => {
    try {
      setIsPosting(true);
      await createMeme(memeFile, memeCaption);
      setMemeFile(null);
      setMemePreview(null);
      setMemeCaption("");
      if (fileInputRef.current) fileInputRef.current.value = null;
      // Switch to feed after posting
      setActiveTab("feed");
    } catch (err) {
      console.error(err);
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-10">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <span>🎬</span> Memes Hub
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Share your funniest memes with the community!
        </p>
      </div>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* TABS */}
      {/* ═══════════════════════════════════════════════════════ */}
      <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl w-fit">
        {/* Post Meme Tab (Only for students & alumni) */}
        {isStudentOrAlumni && (
          <button
            onClick={() => setActiveTab("post")}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition flex items-center gap-2 ${
              activeTab === "post"
                ? "bg-white dark:bg-gray-700 text-pink-600 shadow"
                : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
            }`}
          >
            <Upload size={14} /> Post Meme
          </button>
        )}

        {/* Meme Feed Tab */}
        <button
          onClick={() => setActiveTab("feed")}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition flex items-center gap-2 ${
            activeTab === "feed"
              ? "bg-white dark:bg-gray-700 text-blue-600 shadow"
              : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
          }`}
        >
          <ImageIcon size={14} /> Meme Feed
          {memes?.length > 0 && (
            <span className="bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center ml-1">
              {memes.length}
            </span>
          )}
        </button>
      </div>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* SECTION 1: POST MEME (Only shown when tab is active) */}
      {/* ═══════════════════════════════════════════════════════ */}
      {activeTab === "post" && isStudentOrAlumni && (
        <div>
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
            <div className="flex gap-4">
              {/* Avatar */}
              <div
                className={`w-12 h-12 rounded-full bg-gradient-to-br ${getColor(
                  authUser?._id
                )} flex items-center justify-center text-white font-bold text-sm flex-shrink-0`}
              >
                {getInitials(authUser?.name || "?")}
              </div>

              <div className="flex-1">
                {/* Caption */}
                <textarea
                  rows={3}
                  value={memeCaption}
                  onChange={(e) => setMemeCaption(e.target.value)}
                  placeholder="Write a caption for your meme..."
                  className="w-full bg-gray-50 dark:bg-gray-900 rounded-xl p-3 text-sm border border-gray-200 dark:border-gray-700 outline-none focus:ring-2 focus:ring-pink-500 resize-none"
                />

                {/* File Input */}
                <input
                  ref={fileInputRef}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    setMemeFile(f || null);
                    if (f) {
                      setMemePreview(URL.createObjectURL(f));
                    } else setMemePreview(null);
                  }}
                  type="file"
                  accept="image/*,video/*"
                  className="hidden"
                />

                {/* Action Buttons */}
                <div className="flex items-center gap-2 mt-4 flex-wrap">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-100 dark:bg-gray-700 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 transition"
                  >
                    <ImageIcon size={16} /> Upload Media
                  </button>

                  {memePreview && (
                    <button
                      onClick={() => {
                        setMemeFile(null);
                        setMemePreview(null);
                        if (fileInputRef.current) fileInputRef.current.value = null;
                      }}
                      className="px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition"
                    >
                      ✕ Remove
                    </button>
                  )}

                  <div className="ml-auto">
                    <button
                      onClick={handlePostMeme}
                      disabled={isPosting || (!memeFile && !memeCaption.trim())}
                      className="px-6 py-2 bg-pink-600 text-white rounded-xl text-sm font-medium hover:bg-pink-700 active:scale-95 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isPosting ? "Posting..." : "Post Meme"}
                    </button>
                  </div>
                </div>

                {/* Preview */}
                {memePreview && (
                  <div className="mt-4">
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Preview:</p>
                    {memeFile?.type?.startsWith("video") ? (
                      <video
                        src={memePreview}
                        controls
                        className="w-full rounded-xl max-h-96 bg-black"
                      />
                    ) : (
                      <img
                        src={memePreview}
                        alt="preview"
                        className="w-full rounded-xl object-cover max-h-96"
                      />
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════ */}
      {/* SECTION 2: VIEW MEMES (Only shown when tab is active) */}
      {/* ═══════════════════════════════════════════════════════ */}
      {activeTab === "feed" && (
        <div className="space-y-4">
          {/* Loading */}
          {memesLoading && (
            <div className="text-center text-gray-400 py-12 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700">
              <div className="inline-block animate-spin text-2xl">⌛</div>
              <p className="mt-2">Loading memes…</p>
            </div>
          )}

          {/* Empty State */}
          {!memesLoading && memes?.length === 0 && (
            <div className="text-center text-gray-400 py-16 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 border-dashed">
              <p className="text-4xl mb-2">🎬</p>
              <p className="text-lg">No memes yet!</p>
              {isStudentOrAlumni && (
                <p className="text-sm mt-2">
                  <button
                    onClick={() => setActiveTab("post")}
                    className="text-pink-600 hover:text-pink-700 font-medium"
                  >
                    Click here to post a meme
                  </button>
                </p>
              )}
            </div>
          )}

          {/* Memes Grid */}
          <div className="grid gap-4">
            {memes?.map((m) => (
              <div
                key={m._id}
                className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition duration-200"
              >
                {/* Header */}
                <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-12 h-12 rounded-full bg-gradient-to-br ${getColor(
                        m.author?._id
                      )} flex items-center justify-center text-white font-bold text-sm flex-shrink-0`}
                    >
                      {getInitials(m.author?.name || "?")}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {m.author?.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {m.author?.role && (
                          <span className="capitalize">{m.author.role}</span>
                        )}
                        {m.author?.role && m.createdAt && " • "}
                        <span>{new Date(m.createdAt).toLocaleDateString()}</span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="p-4 space-y-3">
                  {/* Caption */}
                  {m.caption && (
                    <p className="text-gray-800 dark:text-gray-200 text-sm leading-relaxed">
                      {m.caption}
                    </p>
                  )}

                  {/* Media - FIXED: Using getMediaUrl to ensure correct path */}
                  {m.mediaUrl && (
                    <div className="rounded-xl overflow-hidden bg-gray-900">
                      {m.mediaType && m.mediaType.startsWith("video") ? (
                        <video
                          src={getMediaUrl(m.mediaUrl)}
                          controls
                          className="w-full max-h-96"
                        />
                      ) : (
                        <img
                          src={getMediaUrl(m.mediaUrl)}
                          alt="meme"
                          className="w-full max-h-96 object-cover"
                          onError={(e) => {
                            console.error("Image failed to load:", getMediaUrl(m.mediaUrl));
                            e.target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300'%3E%3Crect fill='%23333' width='400' height='300'/%3E%3Ctext x='50%' y='50%' fill='%23999' text-anchor='middle' dy='.3em'%3EImage not found%3C/text%3E%3C/svg%3E";
                          }}
                        />
                      )}
                    </div>
                  )}
                </div>

                {/* Like Button */}
                <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700">
                  <button
                    onClick={async () => {
                      try {
                        await likeMeme(m._id);
                      } catch (err) {
                        console.error(err);
                      }
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-100 hover:bg-red-100 dark:bg-gray-700 dark:hover:bg-red-900/30 text-gray-700 dark:text-gray-200 text-sm font-medium transition duration-200"
                  >
                    <Heart size={16} /> {m.likes?.length || 0} Likes
                  </button>
                </div>

                {/* Comments Section - Reddit Style */}
                <div className="border-t border-gray-200 dark:border-gray-700 p-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                    Comments ({comments[m._id]?.length || 0})
                  </h3>
                  <RedditCommentThread memeId={m._id} comments={comments[m._id] || []} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MemePage;
