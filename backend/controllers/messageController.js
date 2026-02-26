import User from "../models/User.js";
import Message from "../models/Message.js";

// @desc    Get friends list with last message preview
// @route   GET /messages/friends
// @access  Private
export const getFriends = async (req, res) => {
    try {
        const currentUser = await User.findById(req.user._id)
            .populate("friends", "name email role gradYear avatar")
            .lean();

        if (!currentUser) {
            return res.status(404).json({ message: "❌ User not found." });
        }

        // Ensure friends array exists
        const friends = currentUser.friends || [];

        // For each friend, attach the last message between us
        const friendsWithPreview = await Promise.all(
            friends.map(async (friend) => {
                const lastMessage = await Message.findOne({
                    $or: [
                        { sender: req.user._id, receiver: friend._id },
                        { sender: friend._id, receiver: req.user._id },
                    ],
                })
                    .sort({ createdAt: -1 })
                    .lean();

                const unreadCount = await Message.countDocuments({
                    sender: friend._id,
                    receiver: req.user._id,
                    read: false,
                });

                return {
                    ...friend,
                    lastMessage: lastMessage || null,
                    unreadCount,
                };
            })
        );

        // Sort friends by last message time (most recent first)
        friendsWithPreview.sort((a, b) => {
            const aTime = a.lastMessage?.createdAt
                ? new Date(a.lastMessage.createdAt)
                : new Date(0);
            const bTime = b.lastMessage?.createdAt
                ? new Date(b.lastMessage.createdAt)
                : new Date(0);
            return bTime - aTime;
        });

        res.json(friendsWithPreview);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "🔴 Server Error." });
    }
};

// @desc    Get chat history with a specific user
// @route   GET /messages/:userId
// @access  Private
export const getMessages = async (req, res) => {
    try {
        const { userId } = req.params;
        const myId = req.user._id;

        const messages = await Message.find({
            $or: [
                { sender: myId, receiver: userId },
                { sender: userId, receiver: myId },
            ],
        })
            .sort({ createdAt: 1 })
            .lean();

        // Mark messages from this user as read
        await Message.updateMany(
            { sender: userId, receiver: myId, read: false },
            { $set: { read: true } }
        );

        res.json(messages);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "🔴 Server Error." });
    }
};

// @desc    Save a message (called internally from socket handler too)
export const saveMessage = async (senderId, receiverId, content) => {
    const message = await Message.create({
        sender: senderId,
        receiver: receiverId,
        content,
    });
    return message;
};
