import mongoose from "mongoose";

const checkResultSchema = new mongoose.Schema(
  {
    monitor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Monitor",
      required: true,
    },

    isSuccess: {
      type: Boolean,
      required: true,
    },

    statusCode: {
      type: Number,
      default: null,
    },

    responseTimeMs: {
      type: Number,
      default: null,
      min: 0,
    },

    errorMessage: {
      type: String,
      default: null,
    },

    checkedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

checkResultSchema.index({ monitor: 1, checkedAt: -1 });

// remove check results after 30 days
checkResultSchema.index(
  { checkedAt: 1 },
  { expireAfterSeconds: 60 * 60 * 24 * 30 }
);

const CheckResult = mongoose.model(
  "CheckResult",
  checkResultSchema
);

export default CheckResult;