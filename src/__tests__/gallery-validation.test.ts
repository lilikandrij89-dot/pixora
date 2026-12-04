import { describe, it, expect } from "vitest";
import { createGallerySchema, updateGallerySchema } from "@/lib/validations/gallery";

describe("Gallery Validation Schemas (Unit Tests - QA & Dev)", () => {
  describe("createGallerySchema", () => {
    it("accepts valid gallery payload with defaults", () => {
      const payload = {
        title: "Весілля Оксани та Михайла",
        clientName: "Оксана Коваль",
        maxSelectionCount: 30,
        allowDownload: true,
        watermarkEnabled: true,
      };
      const result = createGallerySchema.safeParse(payload);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.mode).toBe("PROOFING");
        expect(result.data.watermarkEnabled).toBe(true);
        expect(result.data.maxSelectionCount).toBe(30);
      }
    });

    it("rejects empty title", () => {
      const emptyResult = createGallerySchema.safeParse({ title: "" });
      expect(emptyResult.success).toBe(false);
    });

    it("enforces title maximum length of 100 characters", () => {
      const longTitle = "A".repeat(101);
      const result = createGallerySchema.safeParse({ title: longTitle });
      expect(result.success).toBe(false);
    });

    it("enforces maxSelectionCount to be positive integer or null", () => {
      const negativeResult = createGallerySchema.safeParse({
        title: "Тестова зйомка",
        maxSelectionCount: -5,
      });
      expect(negativeResult.success).toBe(false);

      const zeroResult = createGallerySchema.safeParse({
        title: "Тестова зйомка",
        maxSelectionCount: 0,
      });
      expect(zeroResult.success).toBe(false);

      const floatResult = createGallerySchema.safeParse({
        title: "Тестова зйомка",
        maxSelectionCount: 3.5,
      });
      expect(floatResult.success).toBe(false);

      const validResult = createGallerySchema.safeParse({
        title: "Тестова зйомка",
        maxSelectionCount: 15,
      });
      expect(validResult.success).toBe(true);
    });
  });

  describe("updateGallerySchema", () => {
    it("allows partial updates for gallery status and lock", () => {
      const payload = {
        isSelectionLocked: true,
        status: "ACTIVE" as const,
        watermarkOpacity: 50,
        watermarkPosition: "CENTER" as const,
      };
      const result = updateGallerySchema.safeParse(payload);
      expect(result.success).toBe(true);
    });

    it("rejects invalid watermark opacity out of 0-100 range", () => {
      const tooHigh = updateGallerySchema.safeParse({ watermarkOpacity: 150 });
      expect(tooHigh.success).toBe(false);

      const tooLow = updateGallerySchema.safeParse({ watermarkOpacity: -10 });
      expect(tooLow.success).toBe(false);
    });
  });
});
