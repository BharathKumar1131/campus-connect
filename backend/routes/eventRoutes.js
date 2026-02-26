import express from "express";
import {
  createEvent,
  getAllEvents,
  getEventById,
  registerForEvent,
  getEventRegistrations,
  updateEvent,
  deleteEvent,
  checkUserRegistration,
} from "../controllers/eventController.js";
import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Specific routes (must come before generic :eventId routes)
router.get("/all", getAllEvents);
router.post("/create", protect, upload.single("eventPhoto"), createEvent);

// Protected specific routes
router.post("/:eventId/register", protect, registerForEvent);
router.get("/:eventId/check-registration", protect, checkUserRegistration);
router.get("/:eventId/registrations", protect, getEventRegistrations);

// Generic routes (must come last)
router.get("/:eventId", getEventById);
router.put("/:eventId", protect, upload.single("eventPhoto"), updateEvent);
router.delete("/:eventId", protect, deleteEvent);

export default router;
