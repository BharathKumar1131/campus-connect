import { useEffect, useState } from "react";
import { useEventStore } from "../store/useEventStore";
import { useAuthStore } from "../store/authStore";
import { Plus, Edit2, Trash2, Loader, X } from "lucide-react";
import { toast } from "react-hot-toast";

const AdminEventManagement = () => {
  const { authUser } = useAuthStore();
  const {
    events,
    getAllEvents,
    createEvent,
    updateEvent,
    deleteEvent,
    getEventRegistrations,
    registrations,
    isLoading,
    isCreating,
  } = useEventStore();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [showRegsModal, setShowRegsModal] = useState(false);
  const [currentRegsEvent, setCurrentRegsEvent] = useState(null);

  const [formData, setFormData] = useState({
    eventName: "",
    description: "",
    eventPhoto: null,
    lastDateToRegister: "",
    teamSize: "solo",
  });

  useEffect(() => {
    getAllEvents();
  }, [getAllEvents]);

  // Redirect if not admin
  if (authUser?.role !== "admin") {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 dark:text-red-400 font-medium">
          You don't have permission to access this page
        </p>
      </div>
    );
  }

  const openCreateModal = () => {
    setEditingEvent(null);
    setFormData({
      eventName: "",
      description: "",
      eventPhoto: null,
      lastDateToRegister: "",
      teamSize: "solo",
    });
    setImagePreview(null);
    setShowCreateModal(true);
  };

  const openEditModal = (event) => {
    setEditingEvent(event);
    setFormData({
      eventName: event.eventName,
      description: event.description,
      eventPhoto: null,
      lastDateToRegister: event.lastDateToRegister.split("T")[0],
      teamSize: event.teamSize,
    });
    setImagePreview(event.eventPhoto?.url || null);
    setShowCreateModal(true);
  };

  const closeModal = () => {
    setShowCreateModal(false);
    setEditingEvent(null);
    setFormData({
      eventName: "",
      description: "",
      eventPhoto: null,
      lastDateToRegister: "",
      teamSize: "solo",
    });
    setImagePreview(null);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData((prev) => ({ ...prev, eventPhoto: file }));
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.eventName || !formData.lastDateToRegister) {
      toast.error("Please fill in Event Name and Registration Deadline");
      return;
    }

    try {
      if (editingEvent) {
        await updateEvent(editingEvent._id, formData);
      } else {
        await createEvent(formData);
      }
      closeModal();
    } catch (error) {
      console.log("Form submission error:", error);
    }
  };

  const handleDeleteEvent = async (eventId) => {
    if (window.confirm("Are you sure you want to delete this event?")) {
      try {
        await deleteEvent(eventId);
      } catch (error) {
        console.log("Delete error:", error);
      }
    }
  };

  const viewRegistrations = async (event) => {
    try {
      await getEventRegistrations(event._id);
      setCurrentRegsEvent(event);
      setShowRegsModal(true);
    } catch (err) {
      console.error("Failed to load registrations", err);
    }
  };

  const getMediaUrl = (url) => {
    if (!url) return "";
    if (url.startsWith("http")) return url;
    return `${import.meta.env.VITE_API_URL || "http://localhost:5000"}${url}`;
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-10">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <span>📅</span> Event Management
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Create and manage campus events
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg flex items-center gap-2 font-medium transition shadow-sm"
        >
          <Plus size={20} />
          Create Event
        </button>
      </div>

      {/* Events List */}
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <Loader className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      ) : events.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            No events created yet
          </p>
          <button
            onClick={openCreateModal}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition"
          >
            Create First Event
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => (
            <div
              key={event._id}
              className="bg-white dark:bg-gray-800 rounded-lg overflow-hidden shadow-md hover:shadow-lg transition border border-gray-200 dark:border-gray-700"
            >
              {/* Event Image */}
              {event.eventPhoto?.url && (
                <img
                  src={getMediaUrl(event.eventPhoto.url)}
                  alt={event.eventName}
                  className="w-full h-48 object-cover"
                />
              )}

              {/* Event Details */}
              <div className="p-4 space-y-3">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white line-clamp-2">
                  {event.eventName}
                </h3>

                {event.description && (
                  <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2">
                    {event.description}
                  </p>
                )}

                <div className="space-y-2 text-sm">
                  <div className="text-gray-600 dark:text-gray-300">
                    <span className="font-semibold">Team Size:</span>{" "}
                    {event.teamSize === "solo" ? "Solo" : `${event.teamSize} Members`}
                  </div>
                  <div className="text-gray-600 dark:text-gray-300">
                    <span className="font-semibold">Teams Registered:</span>{" "}
                    {event.registrations ? event.registrations.length : 0}
                  </div>
                <div className="text-gray-600 dark:text-gray-300">
                    <span className="font-semibold">Register by:</span>{" "}
                    {formatDate(event.lastDateToRegister)}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <button
                    onClick={() => viewRegistrations(event)}
                    className="flex-1 flex items-center justify-center gap-2 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 px-3 py-2 rounded-lg hover:bg-green-200 dark:hover:bg-green-900/50 font-medium transition"
                  >
                    📋
                    Teams
                  </button>
                  <button
                    onClick={() => openEditModal(event)}
                    className="flex-1 flex items-center justify-center gap-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-3 py-2 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/50 font-medium transition"
                  >
                    <Edit2 size={16} />
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteEvent(event._id)}
                    className="flex-1 flex items-center justify-center gap-2 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-3 py-2 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 font-medium transition"
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
            {/* Modal Header */}
            <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                {editingEvent ? "Edit Event" : "Create New Event"}
              </h2>
              <button
                onClick={closeModal}
                className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              >
                <X size={24} />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Event Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Event Name *
                </label>
                <input
                  type="text"
                  value={formData.eventName}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      eventName: e.target.value,
                    }))
                  }
                  placeholder="e.g., Annual Coding Contest"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Describe your event..."
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              {/* Event Photo */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Event Photo
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {imagePreview && (
                  <div className="mt-4">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="max-h-64 rounded-lg object-cover"
                    />
                  </div>
                )}
              </div>

              {/* Team Size */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Team Size *
                </label>
                <select
                  value={formData.teamSize}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      teamSize: e.target.value,
                    }))
                  }
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="solo">Solo</option>
                  <option value="2">2 Members</option>
                  <option value="3">3 Members</option>
                  <option value="4">4 Members</option>
                  <option value="5">5 Members</option>
                </select>
              </div>

              {/* Last Date to Register */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Last Date to Register *
                </label>
                <input
                  type="date"
                  value={formData.lastDateToRegister}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      lastDateToRegister: e.target.value,
                    }))
                  }
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              {/* Submit Button */}
              <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg font-medium transition flex items-center justify-center gap-2"
                >
                  {isCreating ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      {editingEvent ? "Updating..." : "Creating..."}
                    </>
                  ) : editingEvent ? (
                    "Update Event"
                  ) : (
                    "Create Event"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Registrations Modal */}
      {showRegsModal && currentRegsEvent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Teams registered for {currentRegsEvent.eventName}
              </h2>
              <button
                onClick={() => setShowRegsModal(false)}
                className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              >
                <X size={24} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {registrations.length === 0 ? (
                <p className="text-gray-600 dark:text-gray-400">
                  No teams have registered yet.
                </p>
              ) : (
                <ul className="space-y-4">
                  {registrations.map((reg) => (
                    <li
                      key={reg._id}
                      className="border border-gray-200 dark:border-gray-700 rounded-lg p-4"
                    >
                      <p className="font-medium text-gray-900 dark:text-white">
                        Primary: {reg.primaryStudent.name} ({reg.primaryStudent.usn})
                      </p>
                      {reg.teamMembers && reg.teamMembers.length > 0 && (
                        <div className="mt-2">
                          <p className="text-sm font-semibold text-gray-800 dark:text-gray-300">
                            Teammates:
                          </p>
                          <ul className="pl-4 list-disc text-sm text-gray-700 dark:text-gray-400">
                            {reg.teamMembers.map((m, i) => (
                              <li key={i}>
                                {m.name} ({m.usn})
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminEventManagement;

