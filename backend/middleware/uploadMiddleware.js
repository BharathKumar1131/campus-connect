import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

// Get current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Store file in memory temporarily (we'll write to disk in the controller)
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // Limit: 50MB for videos
  fileFilter: function (req, file, cb) {
    // Allow image and video files
    const imageTypes = /jpeg|jpg|png|webp|gif/;
    const videoTypes = /mp4|avi|mov|mkv|webm|flv/;
    const extname =
      imageTypes.test(path.extname(file.originalname).toLowerCase()) ||
      videoTypes.test(path.extname(file.originalname).toLowerCase());
    const imageMimetype = /image\/\w+/.test(file.mimetype);
    const videoMimetype = /video\/\w+/.test(file.mimetype);

    if ((imageMimetype || videoMimetype) && extname) {
      return cb(null, true);
    } else {
      cb(new Error("Only images and videos are allowed!"));
    }
  },
});

export default upload;
