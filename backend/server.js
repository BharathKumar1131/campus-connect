import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/authRoutes.js";
import grievanceRoutes from "./routes/grievanceRoutes.js";

// Import DB connection
import { connectDB } from "./config/db.js";

// Load env vars
dotenv.config();

// Initialize App
const app = express();
const PORT = process.env.PORT || 5000;

// Connect to Database
connectDB();

// Middleware
app.use(express.json()); // Allow JSON body parsing
app.use(cookieParser()); // Parse cookies

// Define which origins are allowed to talk to your API
const allowedOrigins = [
  "http://localhost:5173", // For local development
  "https://resolve-concerns.vercel.app", // Your production frontend
  process.env.CLIENT_URL, // Ensure your env var is also covered
];

// CORS Configuration
app.use(
  cors({
    origin: function (origin, callback) {
      // allow requests with no origin (like mobile apps or curl requests)
      if (!origin) return callback(null, true);

      if (allowedOrigins.indexOf(origin) === -1) {
        const msg =
          "The CORS policy for this site does not allow access from the specified Origin.";
        return callback(new Error(msg), false);
      }
      return callback(null, true);
    },
    credentials: true, // Allow cookies to be sent
    methods: ["GET", "POST", "PUT", "DELETE"],
  })
);

// Basic Route for Testing
app.get("/", (req, res) => {
  res.json({ message: "🚀 API is running..." });
});

app.use("/auth", authRoutes);
app.use("/grievances", grievanceRoutes);

// Start Server
app.listen(PORT, () => {
  console.log(
    `🟢 Server running in ${process.env.NODE_ENV} mode on port ${PORT}...🚀`
  );
});
