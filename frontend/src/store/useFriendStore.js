import { create } from "zustand";
import axiosInstance from "../lib/axios";
import { toast } from "react-hot-toast";

export const useFriendStore = create((set, get) => ({
    users: [],
    incomingRequests: [],
    isLoading: false,

    // Fetch all users with their friendship status relative to me
    getAllUsers: async () => {
        set({ isLoading: true });
        try {
            const res = await axiosInstance.get("/friends/users");
            set({ users: res.data });
        } catch (error) {
            toast.error(error.response?.data?.message || "❌ Failed to load users.");
        } finally {
            set({ isLoading: false });
        }
    },

    // Fetch my incoming pending requests
    getMyRequests: async () => {
        try {
            const res = await axiosInstance.get("/friends/requests");
            set({ incomingRequests: res.data });
        } catch (error) {
            toast.error(error.response?.data?.message || "❌ Failed to load requests.");
        }
    },

    // Send a friend request
    sendRequest: async (userId) => {
        try {
            await axiosInstance.post(`/friends/request/${userId}`);
            toast.success("✅ Friend request sent!");
            // Update local state optimistically – mark as pending + sent
            set((state) => ({
                users: state.users.map((u) =>
                    u._id === userId
                        ? { ...u, requestStatus: "pending", direction: "sent", requestId: "optimistic" }
                        : u
                ),
            }));
        } catch (error) {
            toast.error(error.response?.data?.message || "❌ Failed to send request.");
        }
    },

    // Accept an incoming request
    acceptRequest: async (requestId, senderId) => {
        try {
            await axiosInstance.put(`/friends/accept/${requestId}`);
            toast.success("✅ Request accepted! You are now friends.");
            set((state) => ({
                incomingRequests: state.incomingRequests.filter(
                    (r) => r._id !== requestId
                ),
                users: state.users.map((u) =>
                    u._id === senderId ? { ...u, requestStatus: "accepted" } : u
                ),
            }));
        } catch (error) {
            toast.error(error.response?.data?.message || "❌ Failed to accept.");
        }
    },

    // Reject an incoming request
    rejectRequest: async (requestId, senderId) => {
        try {
            await axiosInstance.put(`/friends/reject/${requestId}`);
            toast.success("Request rejected.");
            set((state) => ({
                incomingRequests: state.incomingRequests.filter(
                    (r) => r._id !== requestId
                ),
                users: state.users.map((u) =>
                    u._id === senderId ? { ...u, requestStatus: "rejected" } : u
                ),
            }));
        } catch (error) {
            toast.error(error.response?.data?.message || "❌ Failed to reject.");
        }
    },

    // Cancel a request I sent
    cancelRequest: async (requestId, userId) => {
        try {
            await axiosInstance.delete(`/friends/cancel/${requestId}`);
            toast.success("Request cancelled.");
            set((state) => ({
                users: state.users.map((u) =>
                    u._id === userId
                        ? { ...u, requestStatus: "none", requestId: null }
                        : u
                ),
            }));
        } catch (error) {
            toast.error(error.response?.data?.message || "❌ Failed to cancel.");
        }
    },
}));
