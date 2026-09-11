import { z } from "zod";

// ─────────────────────────────────────────────────────────────────────────────
// Client Selection Schemas
// ─────────────────────────────────────────────────────────────────────────────

export const togglePhotoSelectionSchema = z.object({
  isSelected: z.boolean({
    required_error: "Поле isSelected обязательно",
    invalid_type_error: "isSelected должен быть булевым значением",
  }),

  clientComment: z
    .string()
    .max(500, "Комментарий не должен превышать 500 символов")
    .nullable()
    .optional(),
});

// ─────────────────────────────────────────────────────────────────────────────
// Inferred Types
// ─────────────────────────────────────────────────────────────────────────────

export type TogglePhotoSelectionInput = z.infer<typeof togglePhotoSelectionSchema>;
