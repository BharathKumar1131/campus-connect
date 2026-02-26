import { create } from "zustand";
import axiosInstance from "../lib/axios";
import { toast } from "react-hot-toast";

export const useEventStore = create((set) => ({
  events: [],
  currentEvent: null,
  isLoading: false,
  isCreating: false,
  registrations: [],

  // Get all events
  getAllEvents: async () => {
    set({ isLoading: true });
    try {
      const res = await axiosInstance.get("/events/all");
      set({ events: res.data });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch events");
    } finally {
      set({ isLoading: false });
    }
  },

  // Get event by ID
  getEventById: async (eventId) => {
    set({ isLoading: true });
    try {
      const res = await axiosInstance.get(`/events/${eventId}`);
      set({ currentEvent: res.data });
      return res.data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch event");
    } finally {
      set({ isLoading: false });
    }
  },

  // Create event (Admin only)
  createEvent: async (eventData) => {
    set({ isCreating: true });
    try {
      const formData = new FormData();
      formData.append("eventName", eventData.eventName);
      formData.append("description", eventData.description || "");
      formData.append("lastDateToRegister", eventData.lastDateToRegister);
      formData.append("teamSize", eventData.teamSize);
      if (eventData.eventPhoto) {
        formData.append("eventPhoto", eventData.eventPhoto);
      }

      console.log("Creating event with:", {
        eventName: eventData.eventName,
        description: eventData.description,
        lastDateToRegister: eventData.lastDateToRegister,
        teamSize: eventData.teamSize,
      });

      const res = await axiosInstance.post("/events/create", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      set((state) => ({
        events: [res.data, ...state.events],
      }));

      toast.success(res.data.message || "Event created successfully!");
      return res.data;
    } catch (error) {
      console.error("Create event error:", error.response?.data || error.message);
      toast.error(error.response?.data?.message || "Failed to create event");
      throw error;
    } finally {
      set({ isCreating: false });
    }
  },

  // Register for event
  registerForEvent: async (eventId, registrationData) => {
    try {
      const res = await axiosInstance.post(
        `/events/${eventId}/register`,
        registrationData
      );
      toast.success(res.data.message || "Registered successfully!");
      return res.data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to register");
      throw error;
    }
  },

  // Get event registrations (Admin)
  getEventRegistrations: async (eventId) => {
    try {
      const res = await axiosInstance.get(`/events/${eventId}/registrations`);
      set({ registrations: res.data });
      return res.data;
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to fetch registrations"
      );
    }
  },

  // Update event (Admin)
  updateEvent: async (eventId, eventData) => {
    set({ isCreating: true });
    try {
      const formData = new FormData();
      formData.append("eventName", eventData.eventName);
      formData.append("description", eventData.description);
      formData.append("lastDateToRegister", eventData.lastDateToRegister);
      formData.append("teamSize", eventData.teamSize);
      if (eventData.eventPhoto && typeof eventData.eventPhoto !== "string") {
        formData.append("eventPhoto", eventData.eventPhoto);
      }

      const res = await axiosInstance.put(`/events/${eventId}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      set((state) => ({
        events: state.events.map((e) => (e._id === eventId ? res.data : e)),
        currentEvent:
          state.currentEvent?._id === eventId ? res.data : state.currentEvent,
      }));

      toast.success(res.data.message || "Event updated successfully!");
      return res.data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update event");
      throw error;
    } finally {
      set({ isCreating: false });
    }
  },

  // Delete event (Admin)
  deleteEvent: async (eventId) => {
    try {
      const res = await axiosInstance.delete(`/events/${eventId}`);
      set((state) => ({
        events: state.events.filter((e) => e._id !== eventId),
      }));
      toast.success(res.data.message || "Event deleted successfully!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete event");
      throw error;
    }
  },

  // Check user registration
  checkUserRegistration: async (eventId) => {
    try {
      const res = await axiosInstance.get(
        `/events/${eventId}/check-registration`
      );
      return res.data;
    } catch (error) {
      console.log("Error checking registration:", error);
    }
  },
}));
