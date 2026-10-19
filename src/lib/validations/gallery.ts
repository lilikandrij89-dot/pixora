import { z } from "zod";

// ─────────────────────────────────────────────────────────────────────────────
// Gallery Schemas
// ─────────────────────────────────────────────────────────────────────────────

export const createGallerySchema = z.object({
  title: z
    .string({ required_error: "Название галереи обязательно" })
    .min(1, "Название не может быть пустым")
    .max(100, "Название не должно превышать 100 символов")
    .trim(),

  clientName: z
    .string()
    .max(100, "Имя клиента не должно превышать 100 символов")
    .trim()
    .optional(),

  // z.coerce.date() принимает ISO-строки, числа и Date-объекты
  shootDate: z.coerce.date().optional(),

  mode: z.enum(["PROOFING", "DELIVERED"]).default("PROOFING"),

  maxSelectionCount: z
    .number()
    .int("Лимит отбора должен быть целым числом")
    .positive("Лимит отбора должен быть положительным")
    .nullable()
    .optional(),

  allowDownload: z.boolean().default(false),
  allowSelection: z.boolean().default(true).optional(),
  watermarkEnabled: z.boolean().default(true).optional(),
  watermarkText: z.string().optional().nullable(),
  slug: z.string().optional().nullable(),
  expiresAt: z.coerce.date().nullable().optional(),
});

export const updateGallerySchema = createGallerySchema
  .partial()
  .extend({
    status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]).optional(),
    isSelectionLocked: z.boolean().optional(),
    slug: z.string().optional().nullable(),
    watermarkEnabled: z.boolean().optional(),
    watermarkText: z.string().optional().nullable(),
    watermarkOpacity: z.number().min(0).max(100).optional(),
    watermarkPosition: z.enum(["CENTER", "BOTTOM_RIGHT", "REPEAT"]).optional(),
    expiresAt: z.coerce.date().nullable().optional(),
  });

// ─────────────────────────────────────────────────────────────────────────────
// Inferred Types
// ─────────────────────────────────────────────────────────────────────────────

export type CreateGalleryInput = z.infer<typeof createGallerySchema>;
export type UpdateGalleryInput = z.infer<typeof updateGallerySchema>;
