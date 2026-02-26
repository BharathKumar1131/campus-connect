import { useEffect, useState } from "react";
import { useEventStore } from "../store/useEventStore";
import { useAuthStore } from "../store/authStore";
import { Calendar, Users, Upload, Loader, X } from "lucide-react";

const EventPage = () => {
  const { authUser } = useAuthStore();
  const {
    events,
    getAllEvents,
    registerForEvent,
    checkUserRegistration,
    isLoading,
  } = useEventStore();

  const [showRegistrationModal, setShowRegistrationModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [isRegistering, setIsRegistering] = useState(false);
  const [userRegistrations, setUserRegistrations] = useState({});

  // Form state
  const [formData, setFormData] = useState({
    studentName: authUser?.name || "",
    usn: "",
    batch: "",
    teamMembers: [],
  });

  const [currentTeamMember, setCurrentTeamMember] = useState({
    name: "",
    usn: "",
    batch: "",
  });

  useEffect(() => {
    getAllEvents();
  }, [getAllEvents]);

  // Check registration status for all events
  useEffect(() => {
    const checkRegistrations = async () => {
      const registrationStatus = {};
      for (const event of events) {
        const result = await checkUserRegistration(event._id);
        if (result) {
          registrationStatus[event._id] = result.isRegistered;
        }
      }
      setUserRegistrations(registrationStatus);
    };

    if (events.length > 0) {
      checkRegistrations();
    }
  }, [events, checkUserRegistration]);

  const openRegistrationModal = (event) => {
    setSelectedEvent(event);
    setShowRegistrationModal(true);
    setFormData({
      studentName: authUser?.name || "",
      usn: "",
      batch: "",
      teamMembers: [],
    });
    setCurrentTeamMember({ name: "", usn: "", batch: "" });
  };

  const closeRegistrationModal = () => {
    setShowRegistrationModal(false);
    setSelectedEvent(null);
    setFormData({
      studentName: authUser?.name || "",
      usn: "",
      batch: "",
      teamMembers: [],
    });
    setCurrentTeamMember({ name: "", usn: "", batch: "" });
  };

  const addTeamMember = () => {
    if (
      currentTeamMember.name &&
      currentTeamMember.usn &&
      currentTeamMember.batch
    ) {
      // compute required sizes explicitly so there is no off-by-one confusion
      const requiredTeamSize =
        selectedEvent.teamSize === "solo"
          ? 1
          : parseInt(selectedEvent.teamSize);
      const allowedTeamMembers = requiredTeamSize - 1; // excluding primary student

      if (formData.teamMembers.length < allowedTeamMembers) {
        setFormData((prev) => ({
          ...prev,
          teamMembers: [...prev.teamMembers, currentTeamMember],
        }));
        setCurrentTeamMember({ name: "", usn: "", batch: "" });
      } else {
        alert(
          `Team can have maximum ${allowedTeamMembers} additional members (${requiredTeamSize} total)`
        );
      }
    } else {
      alert("Please fill all team member details");
    }
  };

  const removeTeamMember = (index) => {
    setFormData((prev) => ({
      ...prev,
      teamMembers: prev.teamMembers.filter((_, i) => i !== index),
    }));
  };

  const handleRegistration = async (e) => {
    e.preventDefault();

    if (!formData.usn || !formData.batch) {
      alert("Please fill in your USN and Batch");
      return;
    }

    const isSolo = selectedEvent.teamSize === "solo";
    const requiredTeamSize =
      selectedEvent.teamSize === "solo"
        ? 1
        : parseInt(selectedEvent.teamSize);
    const requiredAdditional = requiredTeamSize - 1;

    if (!isSolo && formData.teamMembers.length !== requiredAdditional) {
      alert(`Please add ${requiredAdditional} team member(s) for this event`);
      return;
    }

    try {
      setIsRegistering(true);

      const registrationData = {
        primaryStudent: {
          name: formData.studentName,
          usn: formData.usn,
          batch: formData.batch,
        },
        teamMembers:
          selectedEvent.teamSize === "solo" ? [] : formData.teamMembers,
      };

      await registerForEvent(selectedEvent._id, registrationData);

      // Update registration status
      setUserRegistrations((prev) => ({
        ...prev,
        [selectedEvent._id]: true,
      }));

      closeRegistrationModal();
    } catch (error) {
      console.log("Registration error:", error);
    } finally {
      setIsRegistering(false);
    }
  };

  const isEventExpired = (lastDate) => {
    return new Date() > new Date(lastDate);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getMediaUrl = (url) => {
    if (!url) return "";
    if (url.startsWith("http")) return url;
    return `${import.meta.env.VITE_API_URL || "http://localhost:5000"}${url}`;
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-10">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <span>📅</span> Events
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Discover and register for upcoming events
        </p>
      </div>

      {/* Events Grid */}
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <Loader className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      ) : events.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400">No events available</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => {
            const isExpired = isEventExpired(event.lastDateToRegister);
            const isRegistered = userRegistrations[event._id] || false;

            return (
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
                    {/* Team Size */}
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                      <Users size={16} />
                      <span>
                        Team Size:{" "}
                        <span className="font-semibold">
                          {event.teamSize === "solo"
                            ? "Solo"
                            : `${event.teamSize} Members`}
                        </span>
                      </span>
                    </div>

                    {/* Registration Deadline */}
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                      <Calendar size={16} />
                      <span>
                        Register by:{" "}
                        <span className="font-semibold">
                          {formatDate(event.lastDateToRegister)}
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Registration Status */}
                  {isRegistered && (
                    <div className="bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 px-3 py-2 rounded text-sm font-medium text-center">
                      ✅ Registered
                    </div>
                  )}

                  {isExpired && !isRegistered && (
                    <div className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-3 py-2 rounded text-sm font-medium text-center">
                      ❌ Registration Closed
                    </div>
                  )}

                  {/* Register Button */}
                  {!isRegistered && !isExpired && (
                    <button
                      onClick={() => openRegistrationModal(event)}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg font-medium transition mt-3"
                    >
                      Register Now
                    </button>
                  )}

                  {!isRegistered && isExpired && (
                    <button
                      disabled
                      className="w-full bg-gray-300 dark:bg-gray-600 text-gray-600 dark:text-gray-300 px-4 py-2.5 rounded-lg font-medium cursor-not-allowed mt-3"
                    >
                      Registration Closed
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Registration Modal */}
      {showRegistrationModal && selectedEvent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
            {/* Modal Header */}
            <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Register for {selectedEvent.eventName}
              </h2>
              <button
                onClick={closeRegistrationModal}
                className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              >
                <X size={24} />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleRegistration} className="p-6 space-y-6">
              {/* Primary Student Section */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Your Details
                </h3>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Student Name
                  </label>
                  <input
                    type="text"
                    value={formData.studentName}
                    disabled
                    className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg cursor-not-allowed"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      USN *
                    </label>
                    <input
                      type="text"
                      value={formData.usn}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          usn: e.target.value,
                        }))
                      }
                      placeholder="e.g., 4NM23CS001"
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Batch *
                    </label>
                    <input
                      type="text"
                      value={formData.batch}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          batch: e.target.value,
                        }))
                      }
                      placeholder="e.g., 2023-2024"
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Team Members Section (Only for team events) */}
              {selectedEvent.teamSize !== "solo" && (
                <div className="space-y-4 border-t border-gray-200 dark:border-gray-700 pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Team Members ({selectedEvent.teamSize})
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Add {parseInt(selectedEvent.teamSize) - 1} team member(s)
                  </p>

                  {/* Add Team Member Form */}
                  <div className="space-y-3 bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg">
                    <input
                      type="text"
                      placeholder="Team Member Name"
                      value={currentTeamMember.name}
                      onChange={(e) =>
                        setCurrentTeamMember((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />

                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="USN"
                        value={currentTeamMember.usn}
                        onChange={(e) =>
                          setCurrentTeamMember((prev) => ({
                            ...prev,
                            usn: e.target.value,
                          }))
                        }
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <input
                        type="text"
                        placeholder="Batch"
                        value={currentTeamMember.batch}
                        onChange={(e) =>
                          setCurrentTeamMember((prev) => ({
                            ...prev,
                            batch: e.target.value,
                          }))
                        }
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={addTeamMember}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition flex items-center justify-center gap-2"
                    >
                      <Upload size={18} /> Add Team Member
                    </button>
                  </div>

                  {/* Team Members List */}
                  {formData.teamMembers.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                        Added Members ({formData.teamMembers.length}/
                        {parseInt(selectedEvent.teamSize) - 1})
                      </h4>
                      {formData.teamMembers.map((member, index) => (
                        <div
                          key={index}
                          className="flex justify-between items-center bg-blue-50 dark:bg-blue-900/30 p-3 rounded-lg"
                        >
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">
                              {member.name}
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {member.usn} • {member.batch}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeTeamMember(index)}
                            className="text-red-600 hover:text-red-700 dark:text-red-400"
                          >
                            <X size={20} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Submit Button */}
              <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                <button
                  type="button"
                  onClick={closeRegistrationModal}
                  className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isRegistering}
                  className="flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg font-medium transition flex items-center justify-center gap-2"
                >
                  {isRegistering ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      Registering...
                    </>
                  ) : (
                    "Register"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventPage;
