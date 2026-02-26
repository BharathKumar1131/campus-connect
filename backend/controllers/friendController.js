import User from "../models/User.js";
import FriendRequest from "../models/FriendRequest.js";

// @desc    Get all users (for browsing), excluding self, with friendship status
// @route   GET /friends/users
// @access  Private
export const getUsers = async (req, res) => {
    try {
        const currentUserId = req.user._id;

        // Get all users except current user
        const users = await User.find({ _id: { $ne: currentUserId } }).select(
            "name email role gradYear avatar department friends"
        );

        // Get all requests involving the current user
        const requests = await FriendRequest.find({
            $or: [{ sender: currentUserId }, { receiver: currentUserId }],
        });

        // Build a status map for quick lookup
        const usersWithStatus = users.map((u) => {
            const userObj = u.toObject();

            const req1 = requests.find(
                (r) =>
                    r.sender.toString() === currentUserId.toString() &&
                    r.receiver.toString() === u._id.toString()
            );
            const req2 = requests.find(
                (r) =>
                    r.receiver.toString() === currentUserId.toString() &&
                    r.sender.toString() === u._id.toString()
            );

            if (req1) {
                userObj.requestStatus = req1.status; // "pending" | "accepted" | "rejected"
                userObj.requestId = req1._id;
                userObj.direction = "sent";
            } else if (req2) {
                userObj.requestStatus = req2.status;
                userObj.requestId = req2._id;
                userObj.direction = "received";
            } else {
                userObj.requestStatus = "none";
            }

            return userObj;
        });

        res.json(usersWithStatus);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "🔴 Server Error." });
    }
};

// @desc    Send a friend request
// @route   POST /friends/request/:userId
// @access  Private
export const sendRequest = async (req, res) => {
    try {
        const senderId = req.user._id;
        const receiverId = req.params.userId;

        if (senderId.toString() === receiverId) {
            return res
                .status(400)
                .json({ message: "❌ Cannot send request to yourself." });
        }

        const exists = await FriendRequest.findOne({
            sender: senderId,
            receiver: receiverId,
        });
        if (exists) {
            return res.status(400).json({ message: "⚠️ Request already sent." });
        }

        const request = await FriendRequest.create({
            sender: senderId,
            receiver: receiverId,
        });

        // Add to receiver's friendRequests array for quick badge counts
        await User.findByIdAndUpdate(receiverId, {
            $addToSet: { friendRequests: senderId },
        });

        res.status(201).json({ message: "✅ Friend request sent.", request });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "🔴 Server Error." });
    }
};

// @desc    Accept a friend request
// @route   PUT /friends/accept/:requestId
// @access  Private
export const acceptRequest = async (req, res) => {
    try {
        const request = await FriendRequest.findById(req.params.requestId);
        if (!request) {
            return res.status(404).json({ message: "❌ Request not found." });
        }
        if (request.receiver.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "❌ Not authorized." });
        }

        request.status = "accepted";
        await request.save();

        // Add each other as friends
        await User.findByIdAndUpdate(request.sender, {
            $addToSet: { friends: request.receiver },
        });
        await User.findByIdAndUpdate(request.receiver, {
            $addToSet: { friends: request.sender },
            $pull: { friendRequests: request.sender },
        });

        res.json({ message: "✅ Friend request accepted." });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "🔴 Server Error." });
    }
};

// @desc    Reject a friend request
// @route   PUT /friends/reject/:requestId
// @access  Private
export const rejectRequest = async (req, res) => {
    try {
        const request = await FriendRequest.findById(req.params.requestId);
        if (!request) {
            return res.status(404).json({ message: "❌ Request not found." });
        }
        if (request.receiver.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "❌ Not authorized." });
        }

        request.status = "rejected";
        await request.save();

        await User.findByIdAndUpdate(request.receiver, {
            $pull: { friendRequests: request.sender },
        });

        res.json({ message: "✅ Friend request rejected." });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "🔴 Server Error." });
    }
};

// @desc    Cancel / withdraw a sent friend request
// @route   DELETE /friends/cancel/:requestId
// @access  Private
export const cancelRequest = async (req, res) => {
    try {
        const request = await FriendRequest.findById(req.params.requestId);
        if (!request) {
            return res.status(404).json({ message: "❌ Request not found." });
        }
        if (request.sender.toString() !== req.user._id.toString()) {
            return res
                .status(403)
                .json({ message: "❌ Only the sender can cancel." });
        }

        await request.deleteOne();

        await User.findByIdAndUpdate(request.receiver, {
            $pull: { friendRequests: request.sender },
        });

        res.json({ message: "✅ Request cancelled." });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "🔴 Server Error." });
    }
};

// @desc    Get my incoming pending requests
// @route   GET /friends/requests
// @access  Private
export const getMyRequests = async (req, res) => {
    try {
        const requests = await FriendRequest.find({
            receiver: req.user._id,
            status: "pending",
        }).populate("sender", "name email role gradYear avatar");

        res.json(requests);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "🔴 Server Error." });
    }
};
