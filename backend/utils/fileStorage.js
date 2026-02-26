import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

// derive __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure base uploads directory exists
const uploadsDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Save file buffer to disk and return metadata similar to previous Cloudinary stub
export const uploadFile = async (file, folder = "uploads") => {
  try {
    if (!file) {
      throw new Error("No file provided");
    }

    const folderPath = path.join(uploadsDir, folder);
    if (!fs.existsSync(folderPath)) {
      fs.mkdirSync(folderPath, { recursive: true });
    }

    const filename = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}-${file.originalname}`;
    const filepath = path.join(folderPath, filename);

    // write buffer
    fs.writeFileSync(filepath, file.buffer);

    // return an object structured like Cloudinary's minimal response
    return {
      secure_url: `/uploads/${folder}/${filename}`,
      public_id: `${folder}/${filename}`,
      resource_type: file.mimetype.split("/")[0],
      format: file.mimetype.split("/")[1],
    };
  } catch (err) {
    console.error("❌ File upload error:", err.message);
    throw new Error("Failed to upload file: " + err.message);
  }
};

export const deleteFile = async (publicId) => {
  try {
    if (!publicId) return { result: "ok" };
    const filepath = path.join(uploadsDir, publicId);
    if (fs.existsSync(filepath)) {
      fs.unlinkSync(filepath);
    }
    return { result: "ok" };
  } catch (err) {
    console.error("❌ File delete error:", err.message);
    throw new Error("Failed to delete file");
  }
};

export default { uploadFile, deleteFile };