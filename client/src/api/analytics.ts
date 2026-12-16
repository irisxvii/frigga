import api from "./client";

export const getOverview = async () => {
  const { data } = await api.get("/analytics/overview");
  return data.data;
};

export const getUptime = async (period: "24h" | "7d" = "24h") => {
  const { data } = await api.get("/analytics/uptime", {
    params: { period },
  });
  return data.data;
};

export const getResponseTimes = async (period: "24h" | "7d" = "24h") => {
  const { data } = await api.get("/analytics/response-times", {
    params: { period },
  });
  return data.data;
};

export const getIncidents = async () => {
  const { data } = await api.get("/analytics/incidents");
  return data.data;
};
