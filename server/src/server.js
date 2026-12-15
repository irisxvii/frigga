import app from "./app.js";
import "dotenv/config";

import connectDB from "./config/db.js";
import { startMonitorScheduler } from "./services/monitor-scheduler.service.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }

  await connectDB();

  app.listen(PORT, () => {
    console.log(`frigga api running on port ${PORT}`);
    startMonitorScheduler();
  });
};

startServer().catch((error) => {
  console.error("failed to start frigga:", error.message);
  process.exit(1);
});