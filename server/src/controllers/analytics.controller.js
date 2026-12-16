
import mongoose from "mongoose";
import Monitor from "../models/monitor.model.js";
import CheckResult from "../models/check-result.model.js";
import Incident from "../models/incident.model.js";

const getPeriodStart = (period) => {
  const now = new Date();
  const start = new Date(now);

  if (period === "7d") {
    start.setDate(start.getDate() - 7);
  } else {
    start.setHours(start.getHours() - 24);
  }

  return start;
};

const getPeriod = (req, res) => {
  const period = req.query.period || "24h";

  if (!["24h", "7d"].includes(period)) {
    res.status(400).json({
      success: false,
      message: "Period must be 24h or 7d.",
    });
    return null;
  }

  return period;
};

// GET /api/analytics/overview
export const getOverview = async (req, res, next) => {
  try {
    const ownerId = new mongoose.Types.ObjectId(req.user.id);

    const monitorStats = await Monitor.aggregate([
      { $match: { owner: ownerId } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          operational: {
            $sum: { $cond: [{ $eq: ["$state", "operational"] }, 1, 0] },
          },
          degraded: {
            $sum: { $cond: [{ $eq: ["$state", "degraded"] }, 1, 0] },
          },
          down: {
            $sum: { $cond: [{ $eq: ["$state", "down"] }, 1, 0] },
          },
          unknown: {
            $sum: { $cond: [{ $eq: ["$state", "unknown"] }, 1, 0] },
          },
          paused: {
            $sum: { $cond: ["$isPaused", 1, 0] },
          },
        },
      },
    ]);

    const start = getPeriodStart("24h");
    const monitorIds = await Monitor.find({ owner: ownerId }).distinct("_id");

    const responseStats = await CheckResult.aggregate([
      {
        $match: {
          monitor: { $in: monitorIds },
          checkedAt: { $gte: start },
          isSuccess: true,
          responseTimeMs: { $ne: null },
        },
      },
      {
        $group: {
          _id: null,
          averageResponseTimeMs: { $avg: "$responseTimeMs" },
        },
      },
    ]);

    const stats = monitorStats[0] || {
      total: 0,
      operational: 0,
      degraded: 0,
      down: 0,
      unknown: 0,
      paused: 0,
    };

    res.json({
      success: true,
      data: {
        totalMonitors: stats.total,
        operational: stats.operational,
        degraded: stats.degraded,
        down: stats.down,
        unknown: stats.unknown,
        paused: stats.paused,
        averageResponseTimeMs:
          responseStats[0]?.averageResponseTimeMs ?? null,
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/analytics/uptime?period=24h
export const getUptime = async (req, res, next) => {
  try {
    const period = getPeriod(req, res);
    if (!period) return;

    const ownerId = new mongoose.Types.ObjectId(req.user.id);
    const start = getPeriodStart(period);

    const results = await CheckResult.aggregate([
      {
        $match: {
          checkedAt: { $gte: start },
        },
      },
      {
        $lookup: {
          from: "monitors",
          localField: "monitor",
          foreignField: "_id",
          as: "monitor",
        },
      },
      { $unwind: "$monitor" },
      { $match: { "monitor.owner": ownerId } },
      {
        $group: {
          _id: "$monitor._id",
          monitorName: { $first: "$monitor.name" },
          totalChecks: { $sum: 1 },
          successfulChecks: {
            $sum: { $cond: ["$isSuccess", 1, 0] },
          },
        },
      },
      {
        $project: {
          _id: 0,
          monitorId: "$_id",
          monitorName: 1,
          totalChecks: 1,
          successfulChecks: 1,
          uptimePercentage: {
            $multiply: [
              { $divide: ["$successfulChecks", "$totalChecks"] },
              100,
            ],
          },
        },
      },
      { $sort: { monitorName: 1 } },
    ]);

    const totalChecks = results.reduce((sum, item) => sum + item.totalChecks, 0);
    const successfulChecks = results.reduce(
      (sum, item) => sum + item.successfulChecks,
      0
    );

    res.json({
      success: true,
      data: {
        period,
        uptimePercentage:
          totalChecks > 0 ? (successfulChecks / totalChecks) * 100 : null,
        totalChecks,
        successfulChecks,
        failedChecks: totalChecks - successfulChecks,
        monitors: results,
      },
    });
  } catch (error) {
    next(error);
  }
};


// GET /api/analytics/response-times?period=24h
export const getResponseTimes = async (req, res, next) => {
  try {
    const period = getPeriod(req, res);
    if (!period) return;

    const ownerId = new mongoose.Types.ObjectId(req.user.id);
    const start = getPeriodStart(period);

    const monitorIds = await Monitor.find({
      owner: ownerId,
    }).distinct("_id");

    const results = await CheckResult.aggregate([
      {
        $match: {
          monitor: { $in: monitorIds },
          checkedAt: { $gte: start },
          isSuccess: true,
          responseTimeMs: { $ne: null },
        },
      },
      {
        $group: {
          _id: {
            $dateTrunc: {
              date: "$checkedAt",
              unit: period === "24h" ? "minute" : "hour",
              binSize: period === "24h" ? 5 : 1,
            },
          },
          averageResponseTimeMs: {
            $avg: "$responseTimeMs",
          },
          minimumResponseTimeMs: {
            $min: "$responseTimeMs",
          },
          maximumResponseTimeMs: {
            $max: "$responseTimeMs",
          },
          checks: {
            $sum: 1,
          },
        },
      },
      {
        $project: {
          _id: 0,
          timestamp: "$_id",
          averageResponseTimeMs: {
            $round: ["$averageResponseTimeMs", 2],
          },
          minimumResponseTimeMs: 1,
          maximumResponseTimeMs: 1,
          checks: 1,
        },
      },
      {
        $sort: { timestamp: 1 },
      },
    ]);

    res.json({
      success: true,
      data: {
        period,
        points: results,
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/analytics/incidents
export const getIncidents = async (req, res, next) => {
  try {
    const ownerId = new mongoose.Types.ObjectId(req.user.id);
    const now = new Date();

    const [incidents, summary] = await Promise.all([
      Incident.find({ owner: ownerId })
        .populate("monitor", "name url")
        .sort({ startedAt: -1 })
        .limit(100)
        .lean(),

      Incident.aggregate([
        { $match: { owner: ownerId } },
        {
          $project: {
            isActive: { $eq: ["$resolvedAt", null] },
            duration: {
              $cond: [
                { $eq: ["$resolvedAt", null] },
                { $subtract: [now, "$startedAt"] },
                "$durationMs",
              ],
            },
          },
        },
        {
          $group: {
            _id: null,
            totalIncidents: { $sum: 1 },
            activeIncidents: {
              $sum: { $cond: ["$isActive", 1, 0] },
            },
            totalDowntimeMs: { $sum: { $ifNull: ["$duration", 0] } },
          },
        },
      ]),
    ]);

    const data = incidents.map((incident) => ({
      ...incident,
      durationMs: incident.resolvedAt
        ? incident.durationMs
        : Math.max(0, now.getTime() - new Date(incident.startedAt).getTime()),
      isActive: !incident.resolvedAt,
    }));

    const stats = summary[0] || {
      totalIncidents: 0,
      activeIncidents: 0,
      totalDowntimeMs: 0,
    };

    res.json({
      success: true,
      data: {
        incidents: data,
        totalIncidents: stats.totalIncidents,
        activeIncidents: stats.activeIncidents,
        resolvedIncidents: stats.totalIncidents - stats.activeIncidents,
        totalDowntimeMs: stats.totalDowntimeMs,
      },
    });
  } catch (error) {
    next(error);
  }
};