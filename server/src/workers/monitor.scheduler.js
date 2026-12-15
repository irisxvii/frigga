import cron from "node-cron";
import Monitor from "../models/monitor.model.js";
import { checkMonitor } from "../services/monitor-check.service.js";

let isRunning = false;

const runMonitorChecks = async () => {
  if (isRunning) return;
  isRunning = true;

  try {
    const now = Date.now();

    const monitors = await Monitor.find({
      isPaused: false,
    }).sort({ lastCheckedAt: 1 });

    for (const monitor of monitors) {
      const intervalMs = monitor.intervalMinutes * 60 * 1000;

      const isDue =
        !monitor.lastCheckedAt ||
        now - monitor.lastCheckedAt.getTime() >= intervalMs;

      if (!isDue) continue;

      try {
        await checkMonitor(monitor);
      } catch (error) {
        console.error(
          `Monitor check failed (${monitor._id}):`,
          error.message
        );
      }
    }
  } catch (error) {
    console.error("Monitor scheduler error:", error.message);
  } finally {
    isRunning = false;
  }
};
export const startMonitorScheduler = () => {
  console.log("Monitor scheduler started");
  runMonitorChecks();
  cron.schedule("* * * * *", runMonitorChecks);
};
