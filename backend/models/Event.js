import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    eventName: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    eventPhoto: {
      public_id: { type: String }, // local file path/id for cleanup
      url: { type: String },
    },
    lastDateToRegister: {
      type: Date,
      required: true,
    },
    teamSize: {
      type: String,
      enum: ["solo", "2", "3", "4", "5"],
      required: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    registrations: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "EventRegistration",
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const Event = mongoose.model("Event", eventSchema);
export default Event;
