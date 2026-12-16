import api from "./client";

export const getMonitors = async () => {
  const { data } = await api.get("/monitors");
  return data.monitors;
};

export const createMonitor = async (monitor: {
  name: string;
  url: string;
  intervalMinutes: number;
  expectedStatus: number;
  timeoutMs: number;
}) => {
  const { data } = await api.post("/monitors", monitor);
  return data;
};

export const updateMonitor = async (id: string, updates: object) => {
  const { data } = await api.patch(`/monitors/${id}`, updates);
  return data;
};

export const toggleMonitor = async (id: string) => {
  const { data } = await api.patch(`/monitors/${id}/toggle`);
  return data;
};

export const deleteMonitor = async (id: string) => {
  const { data } = await api.delete(`/monitors/${id}`);
  return data;
};
