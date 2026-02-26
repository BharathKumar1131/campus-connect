import { io } from "socket.io-client";
import { create } from "zustand";
import { useChatStore } from "./useChatStore";

const SOCKET_URL =
    import.meta.env.MODE === "development" ? "http://localhost:5000" : "/";

export const useSocketStore = create((set, get) => ({
    socket: null,
    onlineUsers: [],

    // Call after login
    connect: () => {
        const existingSocket = get().socket;
        if (existingSocket?.connected) return;

        const socket = io(SOCKET_URL, {
            withCredentials: true, // Send JWT cookie
            transports: ["websocket"],
        });

        socket.on("connect", () => {
            console.log("🟢 Socket connected:", socket.id);
        });

        socket.on("onlineUsers", (users) => {
            set({ onlineUsers: users });
        });

        // Pipe incoming messages to the chat store
        socket.on("newMessage", (message) => {
            useChatStore.getState().receiveMessage(message);
        });

        socket.on("messageSent", (message) => {
            useChatStore.getState().receiveMessage(message);
        });

        socket.on("disconnect", () => {
            console.log("🔴 Socket disconnected");
        });

        set({ socket });
    },

    // Call on logout
    disconnect: () => {
        const socket = get().socket;
        if (socket) {
            socket.disconnect();
            set({ socket: null, onlineUsers: [] });
        }
    },

    // Send a message via socket
    emitMessage: (receiverId, content) => {
        const socket = get().socket;
        if (socket?.connected) {
            socket.emit("sendMessage", { receiverId, content });
        }
    },

    // Typing indicators
    emitTyping: (receiverId) => {
        get().socket?.emit("typing", { receiverId });
    },
    emitStopTyping: (receiverId) => {
        get().socket?.emit("stopTyping", { receiverId });
    },

    listenTyping: (callback, stopCallback) => {
        const socket = get().socket;
        socket?.on("userTyping", callback);
        socket?.on("userStopTyping", stopCallback);
    },

    removeTypingListeners: () => {
        const socket = get().socket;
        socket?.off("userTyping");
        socket?.off("userStopTyping");
    },
}));
