import { z } from "zod";

const passwordSchema = z
  .string()
  .min(8, "password must contain at least 8 characters")

export const registerSchema = z.object({
  email: z
    .string()
    .trim()
    .email("please enter a valid email")
    .transform((value) => value.toLowerCase()),

  password: passwordSchema,
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email("please enter a valid email")
    .transform((value) => value.toLowerCase()),

  password: z.string().min(1, "password is required"),
});