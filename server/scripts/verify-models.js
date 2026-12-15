import "dotenv/config";

import mongoose from "mongoose";
import connectDB from "../src/config/db.js";

import User from "../src/models/user.model.js";
import Monitor from "../src/models/monitor.model.js";
import CheckResult from "../src/models/check-result.model.js";
import Incident from "../src/models/incident.model.js";

const verifyModels = async () => {
  try {
    await connectDB();

    const models = [
      User,
      Monitor,
      CheckResult,
      Incident,
    ];

    for (const model of models) {
      await model.init();

      console.log(`verified: ${model.modelName}`);
    }

    console.log("all models initialized successfully.");
  } catch (error) {
    console.error("model verification failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

verifyModels();