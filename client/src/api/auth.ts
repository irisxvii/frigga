import api from "./client";

export const loginUser = async (credentials: {
  email: string;
  password: string;
}) => {
  const { data } = await api.post("/auth/login", credentials);
  return data;
};

export const registerUser = async (details: {
  email: string;
  password: string;
}) => {
  const { data } = await api.post("/auth/register", details);
  return data;
};

export const getCurrentUser = async () => {
  const { data } = await api.get("/auth/me");
  return data;
};
