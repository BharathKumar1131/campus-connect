import express from "express";
import {
    getUsers,
    sendRequest,
    acceptRequest,
    rejectRequest,
    cancelRequest,
    getMyRequests,
} from "../controllers/friendController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All routes require authentication
router.get("/users", protect, getUsers);          // Browse all users + status
router.get("/requests", protect, getMyRequests);  // My incoming requests
router.post("/request/:userId", protect, sendRequest);    // Send request
router.put("/accept/:requestId", protect, acceptRequest); // Accept request
router.put("/reject/:requestId", protect, rejectRequest); // Reject request
router.delete("/cancel/:requestId", protect, cancelRequest); // Cancel sent request

export default router;
