import { create } from "zustand";
import axiosInstance from "../lib/axios";
import { toast } from "react-hot-toast";

export const useChatStore = create((set, get) => ({
    friends: [],
    messages: [],
    selectedFriend: null,
    isLoadingFriends: false,
    isLoadingMessages: false,

    // Fetch friends list with last message preview
    getFriends: async () => {
        set({ isLoadingFriends: true });
        try {
            const res = await axiosInstance.get("/messages/friends");
            set({ friends: res.data });
        } catch (error) {
            toast.error(error.response?.data?.message || "❌ Could not load friends.");
        } finally {
            set({ isLoadingFriends: false });
        }
    },

    // Fetch full chat history with a friend
    getMessages: async (userId) => {
        set({ isLoadingMessages: true, messages: [] });
        try {
            const res = await axiosInstance.get(`/messages/${userId}`);
            set({ messages: res.data });
        } catch (error) {
            toast.error(error.response?.data?.message || "❌ Could not load messages.");
        } finally {
            set({ isLoadingMessages: false });
        }
    },

    // Set the currently active chat friend
    selectFriend: (friend) => {
        set({ selectedFriend: friend });
    },

    // Receive a new incoming (or outgoing-confirmed) message
    receiveMessage: (message) => {
        const { selectedFriend, friends } = get();

        // Add to messages if this chat is active
        const isActive =
            selectedFriend &&
            (message.sender === selectedFriend._id ||
                message.receiver === selectedFriend._id);

        if (isActive) {
            set((state) => ({
                messages: [...state.messages, message],
            }));
        }

        // Update the last message preview in the friends sidebar
        set((state) => ({
            friends: state.friends.map((f) => {
                if (f._id === message.sender || f._id === message.receiver) {
                    return {
                        ...f,
                        lastMessage: message,
                        unreadCount:
                            !isActive && message.sender === f._id
                                ? (f.unreadCount || 0) + 1
                                : f.unreadCount || 0,
                    };
                }
                return f;
            }),
        }));
    },

    // Clear unread count for a friend (when you open their chat)
    clearUnread: (friendId) => {
        set((state) => ({
            friends: state.friends.map((f) =>
                f._id === friendId ? { ...f, unreadCount: 0 } : f
            ),
        }));
    },
}));
