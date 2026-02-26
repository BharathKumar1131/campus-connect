import { create } from "zustand";
import axiosInstance from "../lib/axios";
import { toast } from "react-hot-toast";

export const useMemeStore = create((set, get) => ({
    memes: [],
    isLoading: false,

    getMemes: async () => {
        set({ isLoading: true });
        try {
            const res = await axiosInstance.get("/memes");
            set({ memes: res.data });
        } catch (err) {
            toast.error(err.response?.data?.message || "❌ Failed to load memes.");
        } finally {
            set({ isLoading: false });
        }
    },

    createMeme: async (file, caption) => {
        try {
            const form = new FormData();
            if (file) form.append("media", file);
            form.append("caption", caption || "");

            const res = await axiosInstance.post("/memes", form, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            set((state) => ({ memes: [res.data, ...state.memes] }));
            toast.success("✅ Meme posted.");
            return res.data;
        } catch (err) {
            toast.error(err.response?.data?.message || "❌ Failed to post meme.");
            throw err;
        }
    },

    likeMeme: async (memeId) => {
        try {
            const res = await axiosInstance.post(`/memes/${memeId}/like`);
            // Expect updated meme
            const updated = res.data;
            set((state) => ({ memes: state.memes.map((m) => (m._id === updated._id ? updated : m)) }));
            return updated;
        } catch (err) {
            toast.error(err.response?.data?.message || "❌ Failed to like.");
            throw err;
        }
    },
}));

export default useMemeStore;
