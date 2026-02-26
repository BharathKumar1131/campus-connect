import mongoose from "mongoose";

const memeSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    caption: {
      type: String,
      trim: true,
      default: "",
    },
    mediaUrl: {
      type: String,
      required: false, // Optional if caption-only memes allowed
    },
    mediaType: {
      type: String, // "image/jpeg", "video/mp4", etc.
      default: "",
    },
    public_id: {
      type: String, // Local storage path or identifier for cleanup
      default: "",
    },
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  { timestamps: true }
);

const Meme = mongoose.model("Meme", memeSchema);
export default Meme;
