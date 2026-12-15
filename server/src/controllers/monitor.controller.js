
import Monitor from "../models/monitor.model.js";

export const createMonitor = async (req, res) => {
  try {
    const monitor = await Monitor.create({
      ...req.body,
      owner: req.user.id,
    });

    return res.status(201).json({
      success: true,
      monitor,
    });
  } catch (error) {
    console.error("create monitor error:", error.message);
    return res.status(500).json({
      success: false,
      message: "unable to create monitor",
    });
  }
};

export const getMonitors = async (req, res) => {
  try {
    const monitors = await Monitor.find({
      owner: req.user.id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: monitors.length,
      monitors,
    });
  } catch (error) {
    console.error("get monitors error:", error.message);
    return res.status(500).json({
      success: false,
      message: "unable to retrieve monitors",
    });
  }
};

export const getMonitor = async (req, res) => {
  try {
    const monitor = await Monitor.findOne({
      _id: req.params.id,
      owner: req.user.id,
    });

    if (!monitor) {
      return res.status(404).json({
        success: false,
        message: "monitor not found",
      });
    }

    return res.status(200).json({
      success: true,
      monitor,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({
        success: false,
        message: "monitor not found",
      });
    }

    console.error("get monitor error:", error.message);
    return res.status(500).json({
      success: false,
      message: "unable to retrieve monitor",
    });
  }
};

export const updateMonitor = async (req, res) => {
  try {
    const monitor = await Monitor.findOneAndUpdate(
      {
        _id: req.params.id,
        owner: req.user.id,
      },
      { $set: req.body },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!monitor) {
      return res.status(404).json({
        success: false,
        message: "monitor not found",
      });
    }

    return res.status(200).json({
      success: true,
      monitor,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({
        success: false,
        message: "monitor not found",
      });
    }

    console.error("Update monitor error:", error.message);
    return res.status(500).json({
      success: false,
      message: "unable to update monitor",
    });
  }
};

export const toggleMonitor = async (req, res) => {
  try {
    const monitor = await Monitor.findOne({
      _id: req.params.id,
      owner: req.user.id,
    });

    if (!monitor) {
      return res.status(404).json({
        success: false,
        message: "monitor not found",
      });
    }

    monitor.isPaused = !monitor.isPaused;
    await monitor.save();

    return res.status(200).json({
      success: true,
      monitor,
    });
  } catch (error) {
    console.error("toggle monitor error:", error.message);
    return res.status(500).json({
      success: false,
      message: "unable to update monitor status",
    });
  }
};

export const deleteMonitor = async (req, res) => {
  try {
    const monitor = await Monitor.findOneAndDelete({
      _id: req.params.id,
      owner: req.user.id,
    });

    if (!monitor) {
      return res.status(404).json({
        success: false,
        message: "monitor not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "monitor deleted successfully",
    });
  } catch (error) {
    console.error("Delete monitor error:", error.message);
    return res.status(500).json({
      success: false,
      message: "unable to delete monitor",
    });
  }
};
