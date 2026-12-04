import { describe, it, expect } from "vitest";
import { registerSchema, loginSchema } from "@/lib/validations/auth";

describe("Auth Validation Schemas (Unit Tests - QA & Dev)", () => {
  describe("registerSchema", () => {
    it("accepts valid registration payload", () => {
      const valid = {
        email: "photographer@pixora.app",
        password: "securePassword123",
        name: "Андрій Лілік",
        studioName: "Lilik Studio",
      };
      const result = registerSchema.safeParse(valid);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.email).toBe("photographer@pixora.app");
        expect(result.data.name).toBe("Андрій Лілік");
      }
    });

    it("rejects invalid email formats", () => {
      const invalidEmails = ["not-an-email", "test@", "@domain.com", "spaces in@email.com"];
      for (const email of invalidEmails) {
        const result = registerSchema.safeParse({
          email,
          password: "password123",
          name: "Іван",
        });
        expect(result.success).toBe(false);
      }
    });

    it("enforces minimum password length of 8 characters", () => {
      const shortPasswordResult = registerSchema.safeParse({
        email: "test@example.com",
        password: "1234567", // 7 chars
        name: "Олександр",
      });
      expect(shortPasswordResult.success).toBe(false);

      const validPasswordResult = registerSchema.safeParse({
        email: "test@example.com",
        password: "12345678", // 8 chars
        name: "Олександр",
      });
      expect(validPasswordResult.success).toBe(true);
    });

    it("rejects names shorter than 2 characters", () => {
      const result = registerSchema.safeParse({
        email: "test@example.com",
        password: "password123",
        name: "А", // 1 char
      });
      expect(result.success).toBe(false);
    });
  });

  describe("loginSchema", () => {
    it("accepts valid login credentials", () => {
      const result = loginSchema.safeParse({
        email: "user@example.com",
        password: "anyPassword",
      });
      expect(result.success).toBe(true);
    });

    it("rejects empty password", () => {
      const result = loginSchema.safeParse({
        email: "user@example.com",
        password: "",
      });
      expect(result.success).toBe(false);
    });
  });
});
