import mongoose from "mongoose";

const timeSessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    label: {
      type: String,
      trim: true,
      default: "Focus session",
      maxlength: [120, "Session label must be 120 characters or fewer"],
    },
    durationSec: {
      type: Number,
      required: true,
      min: [1, "Session duration must be at least 1 second"],
    },
    startedAt: {
      type: Date,
      required: true,
    },
    endedAt: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

timeSessionSchema.index({ user: 1, startedAt: -1 });

timeSessionSchema.methods.toPublicJSON = function toPublicJSON() {
  return {
    id: this._id.toString(),
    label: this.label,
    durationSec: this.durationSec,
    startedAt: this.startedAt,
    endedAt: this.endedAt,
    createdAt: this.createdAt,
  };
};

const TimeSession = mongoose.model("TimeSession", timeSessionSchema);
export default TimeSession;
