import mongoose from "mongoose";

export const getHealth = (req, res) => {
  res.status(200).json({
    success: true,
    message: "frigga API is running",
  });
};

export const getReadiness = (req, res) => {
  const databaseConnected =
    mongoose.connection.readyState === 1;

  if (!databaseConnected) {
    return res.status(503).json({
      success: false,
      message: "service is not ready",
      database: "disconnected",
    });
  }

  return res.status(200).json({
    success: true,
    message: "frigga API is ready",
    database: "connected",
  });
};