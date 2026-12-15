import mongoose from "mongoose";

const monitorSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    url: {
      type: String,
      required: true,
      trim: true,
      validate: {
        validator(value) {
          try {
            const parsed = new URL(value);

            return (
              ["http:", "https:"].includes(parsed.protocol) &&
              Boolean(parsed.hostname)
            );
          } catch {
            return false;
          }
        },
        message: "A valid HTTP or HTTPS URL is required.",
      },
    },

    intervalMinutes: {
      type: Number,
      enum: [1, 5, 15],
      default: 5,
    },

    expectedStatus: {
      type: Number,
      default: 200,
      min: 100,
      max: 599,
    },

    timeoutMs: {
      type: Number,
      default: 10000,
      min: 1000,
      max: 30000,
    },

    state: {
      type: String,
      enum: ["unknown", "operational", "degraded", "down"],
      default: "unknown",
    },

    isPaused: {
      type: Boolean,
      default: false,
    },

    consecutiveFailures: {
      type: Number,
      default: 0,
      min: 0,
    },

    lastCheckedAt: {
      type: Date,
      default: null,
    },

    lastResponseTimeMs: {
      type: Number,
      default: null,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

monitorSchema.index({ owner: 1, createdAt: -1 });
monitorSchema.index({ isPaused: 1, intervalMinutes: 1 });

const Monitor = mongoose.model("Monitor", monitorSchema);

export default Monitor;