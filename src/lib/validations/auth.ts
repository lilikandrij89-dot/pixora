import { z } from "zod";

// ─────────────────────────────────────────────────────────────────────────────
// Auth Validation Schemas
// ─────────────────────────────────────────────────────────────────────────────

export const registerSchema = z.object({
  email: z
    .string({ required_error: "Email обязателен" })
    .email("Некорректный email"),
  password: z
    .string({ required_error: "Пароль обязателен" })
    .min(8, "Пароль должен содержать минимум 8 символов"),
  name: z
    .string({ required_error: "Имя обязательно" })
    .min(2, "Имя должно содержать минимум 2 символа")
    .trim(),
  studioName: z.string().trim().optional(),
});

export const loginSchema = z.object({
  email: z
    .string({ required_error: "Email обязателен" })
    .email("Некорректный email"),
  password: z
    .string({ required_error: "Пароль обязателен" })
    .min(1, "Пароль обязателен"),
});

// ─────────────────────────────────────────────────────────────────────────────
// Inferred Types
// ─────────────────────────────────────────────────────────────────────────────

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
