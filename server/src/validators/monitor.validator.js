
import { z } from "zod";

const httpUrlSchema = z.string().trim().url().refine((value) => {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol);
  } catch {
    return false;
  }
}, "Only HTTP and HTTPS URLs are allowed");

export const createMonitorSchema = z.object({
  name: z.string().trim().min(1).max(100),
  url: httpUrlSchema,
  intervalMinutes: z.coerce.number().int().refine(
    (value) => [1, 5, 15].includes(value),
    "Interval must be 1, 5, or 15 minutes"
  ).default(5),
  expectedStatus: z.coerce.number().int().min(100).max(599).default(200),
  timeoutMs: z.coerce.number().int().min(1000).max(30000).default(10000),
});

export const updateMonitorSchema = createMonitorSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });
