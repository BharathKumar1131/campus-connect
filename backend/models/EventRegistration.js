import mongoose from "mongoose";

const eventRegistrationSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },
    // Primary registrant (the one who registers)
    primaryStudent: {
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
      name: String,
      usn: String,
      batch: String,
    },
    // Team members (empty if solo)
    teamMembers: [
      {
        name: String,
        usn: String,
        batch: String,
      },
    ],
    registrationStatus: {
      type: String,
      enum: ["registered", "confirmed", "rejected"],
      default: "registered",
    },
  },
  { timestamps: true }
);

const EventRegistration = mongoose.model(
  "EventRegistration",
  eventRegistrationSchema
);
export default EventRegistration;
