import mongoose from "mongoose";

const incidentSchema = new mongoose.Schema(
  {
    monitor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Monitor",
      required: true,
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    startedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },

    resolvedAt: {
      type: Date,
      default: null,
    },

    lastError: {
      type: String,
      default: null,
    },

    durationMs: {
      type: Number,
      default: null,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

incidentSchema.index({ monitor: 1, startedAt: -1 });
incidentSchema.index({ owner: 1, startedAt: -1 });

// prevent multiple active incidents for the same monitor
incidentSchema.index(
  { monitor: 1 },
  {
    unique: true,
    partialFilterExpression: { resolvedAt: null },
  }
);

const Incident = mongoose.model("Incident", incidentSchema);

export default Incident;