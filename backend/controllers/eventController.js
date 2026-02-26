import Event from "../models/Event.js";
import EventRegistration from "../models/EventRegistration.js";
import { uploadFile, deleteFile } from "../utils/fileStorage.js";

// Create Event (Admin only)
export const createEvent = async (req, res) => {
  try {
    const { eventName, description, lastDateToRegister, teamSize } = req.body;
    const userId = req.user.id;
    const userRole = req.user.role;

    // Check if user is admin
    if (userRole !== "admin") {
      return res.status(403).json({
        message: "Only administrators can create events",
      });
    }

    if (!eventName || !lastDateToRegister || !teamSize) {
      return res
        .status(400)
        .json({
          message:
            "Event name, last date to register, and team size are required",
        });
    }

    let eventPhoto = {};
    if (req.file) {
      const result = await uploadFile(req.file);
      eventPhoto = {
        public_id: result.public_id,
        url: result.secure_url,
      };
    }

    const newEvent = new Event({
      eventName,
      description,
      eventPhoto,
      lastDateToRegister,
      teamSize,
      createdBy: userId,
    });

    await newEvent.save();
    await newEvent.populate("createdBy", "name email");

    res.status(201).json({
      _id: newEvent._id,
      eventName: newEvent.eventName,
      description: newEvent.description,
      eventPhoto: newEvent.eventPhoto,
      lastDateToRegister: newEvent.lastDateToRegister,
      teamSize: newEvent.teamSize,
      createdBy: newEvent.createdBy,
      message: "✅ Event created successfully!",
    });
  } catch (error) {
    console.log("Error in createEvent:", error);
    res
      .status(500)
      .json({
        message: "Error creating event",
        error: error.message,
      });
  }
};

// Get All Events (For students to view)
export const getAllEvents = async (req, res) => {
  try {
    // only return active events whose registration deadline has not passed
    const now = new Date();
    const events = await Event.find({
      isActive: true,
      lastDateToRegister: { $gte: now },
    })
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json(events);
  } catch (error) {
    console.log("Error in getAllEvents:", error);
    res
      .status(500)
      .json({
        message: "Error fetching events",
        error: error.message,
      });
  }
};

// Get Single Event Details
export const getEventById = async (req, res) => {
  try {
    const { eventId } = req.params;
    const now = new Date();

    // hide events that are inactive or past the deadline
    const event = await Event.findOne({
      _id: eventId,
      isActive: true,
      lastDateToRegister: { $gte: now },
    })
      .populate("createdBy", "name email")
      .populate("registrations");

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.status(200).json(event);
  } catch (error) {
    console.log("Error in getEventById:", error);
    res
      .status(500)
      .json({
        message: "Error fetching event",
        error: error.message,
      });
  }
};

// Register for Event
export const registerForEvent = async (req, res) => {
  try {
    const { eventId } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;
    const { primaryStudent, teamMembers } = req.body;

    // Prevent alumni from registering for events
    if (userRole === "alumni") {
      return res.status(403).json({ message: "Alumni cannot register for events" });
    }
    // Validate event exists
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // Check if registration deadline has passed
    if (new Date() > new Date(event.lastDateToRegister)) {
      return res
        .status(400)
        .json({ message: "Registration deadline has passed" });
    }

    // Validate team size
    const requiredTeamSize = event.teamSize === "solo" ? 1 : parseInt(event.teamSize);
    const totalMembers = 1 + (teamMembers ? teamMembers.length : 0);

    if (event.teamSize !== "solo" && totalMembers !== requiredTeamSize) {
      return res.status(400).json({
        message: `Team size should be ${requiredTeamSize} members for this event`,
      });
    }

    if (event.teamSize === "solo" && teamMembers && teamMembers.length > 0) {
      return res.status(400).json({
        message: "Solo event cannot have team members",
      });
    }

    // Check if student already registered
    const existingRegistration = await EventRegistration.findOne({
      eventId,
      "primaryStudent.userId": userId,
    });

    if (existingRegistration) {
      return res
        .status(400)
        .json({ message: "You have already registered for this event" });
    }

    // Create registration
    const registration = new EventRegistration({
      eventId,
      primaryStudent: {
        userId,
        ...primaryStudent,
      },
      teamMembers: teamMembers || [],
    });

    await registration.save();

    // Add registration to event
    event.registrations.push(registration._id);
    await event.save();

    res.status(201).json({
      ...registration.toObject(),
      message: "✅ Registered for event successfully!",
    });
  } catch (error) {
    console.log("Error in registerForEvent:", error);
    res
      .status(500)
      .json({
        message: "Error registering for event",
        error: error.message,
      });
  }
};

// Get Event Registrations (Admin only)
export const getEventRegistrations = async (req, res) => {
  try {
    const { eventId } = req.params;
    const userRole = req.user.role;

    // Check if user is admin
    if (userRole !== "admin") {
      return res.status(403).json({
        message: "Only administrators can view event registrations",
      });
    }

    const registrations = await EventRegistration.find({
      eventId,
    }).populate("primaryStudent.userId", "name email usn batch");

    res.status(200).json(registrations);
  } catch (error) {
    console.log("Error in getEventRegistrations:", error);
    res
      .status(500)
      .json({
        message: "Error fetching registrations",
        error: error.message,
      });
  }
};

// Update Event (Admin only)
export const updateEvent = async (req, res) => {
  try {
    const { eventId } = req.params;
    const { eventName, description, lastDateToRegister, teamSize } = req.body;
    const userRole = req.user.role;

    // Check if user is admin
    if (userRole !== "admin") {
      return res.status(403).json({
        message: "Only administrators can update events",
      });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // Update fields
    if (eventName) event.eventName = eventName;
    if (description) event.description = description;
    if (lastDateToRegister) event.lastDateToRegister = lastDateToRegister;
    if (teamSize) event.teamSize = teamSize;

    // Update photo if provided
    if (req.file) {
      if (event.eventPhoto.public_id) {
        await deleteFile(event.eventPhoto.public_id);
      }
      const result = await uploadFile(req.file);
      event.eventPhoto = {
        public_id: result.public_id,
        url: result.secure_url,
      };
    }

    await event.save();

    res.status(200).json({
      ...event.toObject(),
      message: "✅ Event updated successfully!",
    });
  } catch (error) {
    console.log("Error in updateEvent:", error);
    res
      .status(500)
      .json({
        message: "Error updating event",
        error: error.message,
      });
  }
};

// Delete Event (Admin only)
export const deleteEvent = async (req, res) => {
  try {
    const { eventId } = req.params;
    const userRole = req.user.role;

    // Check if user is admin
    if (userRole !== "admin") {
      return res.status(403).json({
        message: "Only administrators can delete events",
      });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // Delete photo from local storage
    if (event.eventPhoto.public_id) {
      await deleteFile(event.eventPhoto.public_id);
    }

    // Delete all registrations
    await EventRegistration.deleteMany({ eventId });

    // Delete event
    await Event.findByIdAndDelete(eventId);

    res.status(200).json({ message: "✅ Event deleted successfully!" });
  } catch (error) {
    console.log("Error in deleteEvent:", error);
    res
      .status(500)
      .json({
        message: "Error deleting event",
        error: error.message,
      });
  }
};

// Check if user registered for event
export const checkUserRegistration = async (req, res) => {
  try {
    const { eventId } = req.params;
    const userId = req.user.id;

    const registration = await EventRegistration.findOne({
      eventId,
      "primaryStudent.userId": userId,
    });

    res.status(200).json({
      isRegistered: !!registration,
      registration: registration || null,
    });
  } catch (error) {
    console.log("Error in checkUserRegistration:", error);
    res
      .status(500)
      .json({
        message: "Error checking registration",
        error: error.message,
      });
  }
};
