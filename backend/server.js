import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";

import authRoutes from "./routes/authRoutes.js";
import grievanceRoutes from "./routes/grievanceRoutes.js";
import friendRoutes from "./routes/friendRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import memeRoutes from "./routes/memeRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";

import { connectDB } from "./config/db.js";
import { saveMessage } from "./controllers/messageController.js";
import User from "./models/User.js";

// Load env vars
dotenv.config();

// Initialize App
const app = express();
const httpServer = createServer(app); // Wrap express with http server for Socket.io
const PORT = process.env.PORT || 5000;

// Connect to Database
connectDB();

// Middleware
app.use(express.json());
app.use(cookieParser());

// Serve uploaded files as static content
app.use("/uploads", express.static("uploads"));

// Define which origins are allowed
const allowedOrigins = [
  "http://localhost:5173",
  "https://resolve-concerns.vercel.app",
  process.env.CLIENT_URL,
];

// CORS Configuration
app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.indexOf(origin) === -1) {
        const msg =
          "The CORS policy for this site does not allow access from the specified Origin.";
        return callback(new Error(msg), false);
      }
      return callback(null, true);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
  })
);

// ────────────────────────────────────────────────────────
// Socket.io Setup
// ────────────────────────────────────────────────────────
const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST"],
  },
});

// Map userId → socketId for live presence
const onlineUsers = new Map();

// Authenticate socket connections using the JWT cookie
io.use((socket, next) => {
  try {
    const cookie = socket.handshake.headers.cookie || "";
    const jwtMatch = cookie.match(/jwt=([^;]+)/);
    if (!jwtMatch) return next(new Error("Authentication error"));

    const decoded = jwt.verify(jwtMatch[1], process.env.JWT_SECRET);
    socket.userId = decoded.userId;
    next();
  } catch {
    next(new Error("Authentication error"));
  }
});

io.on("connection", (socket) => {
  const userId = socket.userId;
  console.log(`🟢 Socket connected: user ${userId}`);

  // Register user in online map and join their private room
  onlineUsers.set(userId, socket.id);
  socket.join(userId); // Private room = userId

  // Broadcast online user list
  io.emit("onlineUsers", Array.from(onlineUsers.keys()));

  // ── SEND MESSAGE ──────────────────────────────────────
  socket.on("sendMessage", async ({ receiverId, content }) => {
    if (!receiverId || !content?.trim()) return;

    try {
      // Save to DB
      const message = await saveMessage(userId, receiverId, content.trim());

      const payload = {
        _id: message._id,
        sender: userId,
        receiver: receiverId,
        content: message.content,
        createdAt: message.createdAt,
        read: false,
      };

      // Emit to receiver's room (if online)
      io.to(receiverId).emit("newMessage", payload);

      // Also confirm back to sender
      socket.emit("messageSent", payload);
    } catch (err) {
      console.error("Socket sendMessage error:", err);
      socket.emit("messageError", { message: "Failed to send message." });
    }
  });

  // ── TYPING INDICATORS ────────────────────────────────
  socket.on("typing", ({ receiverId }) => {
    socket.to(receiverId).emit("userTyping", { senderId: userId });
  });
  socket.on("stopTyping", ({ receiverId }) => {
    socket.to(receiverId).emit("userStopTyping", { senderId: userId });
  });

  // ── DISCONNECT ───────────────────────────────────────
  socket.on("disconnect", () => {
    console.log(`🔴 Socket disconnected: user ${userId}`);
    onlineUsers.delete(userId);
    io.emit("onlineUsers", Array.from(onlineUsers.keys()));
  });
});

// ────────────────────────────────────────────────────────
// REST Routes
// ────────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({ message: "🚀 API is running..." });
});

app.use("/auth", authRoutes);
app.use("/grievances", grievanceRoutes);
app.use("/friends", friendRoutes);
app.use("/messages", messageRoutes);
app.use("/memes", memeRoutes);
app.use("/comments", commentRoutes);
app.use("/events", eventRoutes);

// Start Server (use httpServer, NOT app.listen)
httpServer.listen(PORT, () => {
  console.log(
    `🟢 Server running in ${process.env.NODE_ENV} mode on port ${PORT}...🚀`
  );
});
