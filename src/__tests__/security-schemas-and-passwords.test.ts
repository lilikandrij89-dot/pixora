import { describe, it, expect, beforeEach, afterEach } from "vitest";
import zxcvbn from "zxcvbn";
import { togglePhotoSelectionSchema } from "@/lib/validations/selection";
import { singleLine, uuid, accessToken, pagination } from "@/lib/security/schemas";
import {
  hashPassword,
  verifyPassword,
  generateApiKey,
  hashApiKey,
  looksLikeApiKey,
  verifyApiKey,
} from "@/lib/security/secrets";
import {
  getClientIp,
  isBlockedUserAgent,
  isAllowedOrigin,
} from "@/lib/security/config";

describe("Security Schemas, Password Strength & Edge Config", () => {
  describe("togglePhotoSelectionSchema (Zod)", () => {
    it("accepts boolean isSelected with optional clientComment", () => {
      expect(
        togglePhotoSelectionSchema.safeParse({
          isSelected: true,
          clientComment: "Ретуш обличчя, будь ласка",
        }).success
      ).toBe(true);

      expect(
        togglePhotoSelectionSchema.safeParse({
          isSelected: false,
          clientComment: null,
        }).success
      ).toBe(true);
    });

    it("rejects non-boolean isSelected and comments over 500 chars", () => {
      expect(
        togglePhotoSelectionSchema.safeParse({ isSelected: "true" }).success
      ).toBe(false);

      expect(
        togglePhotoSelectionSchema.safeParse({
          isSelected: true,
          clientComment: "a".repeat(501),
        }).success
      ).toBe(false);
    });
  });

  describe("Paranoid Zod Primitives (src/lib/security/schemas.ts)", () => {
    it("singleLine rejects NUL bytes and control characters while trimming", () => {
      const schema = singleLine(50, 2);
      const ok = schema.safeParse("  Wedding Shoot 2026  ");
      expect(ok.success).toBe(true);
      if (ok.success) expect(ok.data).toBe("Wedding Shoot 2026");

      expect(schema.safeParse("bad\u0000null").success).toBe(false);
      expect(schema.safeParse("line1\nline2").success).toBe(false);
      expect(schema.safeParse("a").success).toBe(false);
      expect(schema.safeParse({ $ne: null }).success).toBe(false);
    });

    it("validates UUIDs, accessTokens, and pagination bounds", () => {
      expect(uuid.safeParse("b7c0b8f1-c733-4a40-9aa7-f1f87fd6878a").success).toBe(true);
      expect(uuid.safeParse("not-a-uuid").success).toBe(false);

      expect(accessToken.safeParse("abcDEF_123456-xyz").success).toBe(true);
      expect(accessToken.safeParse("short").success).toBe(false);
      expect(accessToken.safeParse("invalid/token!").success).toBe(false);

      expect(pagination.limit.parse("25")).toBe(25);
      expect(pagination.limit.safeParse("500").success).toBe(false);
      expect(pagination.offset.parse(undefined)).toBe(0);
      expect(pagination.offset.safeParse(-1).success).toBe(false);
    });
  });

  describe("Password Strength Evaluation (zxcvbn)", () => {
    it("scores trivial passwords low and complex passphrases high", () => {
      expect(zxcvbn("12345678").score).toBeLessThanOrEqual(1);
      expect(zxcvbn("password").score).toBeLessThanOrEqual(1);
      expect(zxcvbn("K9!vR#2pQx7@Lm4$Tz8").score).toBeGreaterThanOrEqual(3);
    });
  });

  describe("Secrets: Password / Gallery PIN Hashing & API Keys", () => {
    const originalPepper = process.env.API_KEY_PEPPER;

    beforeEach(() => {
      process.env.API_KEY_PEPPER = "test-pepper-value-at-least-32-characters-long-12345";
    });

    afterEach(() => {
      if (originalPepper === undefined) {
        delete process.env.API_KEY_PEPPER;
      } else {
        process.env.API_KEY_PEPPER = originalPepper;
      }
    });

    it("hashes and verifies gallery PIN / password with bcrypt", async () => {
      const hash = await hashPassword("GalleryPin#2026");
      expect(hash).not.toBe("GalleryPin#2026");
      expect(hash.startsWith("$2")).toBe(true);
      expect(await verifyPassword("GalleryPin#2026", hash)).toBe(true);
      expect(await verifyPassword("WrongPin#2026", hash)).toBe(false);
    });

    it("generates, validates format, and timing-safe verifies API keys", () => {
      const generated = generateApiKey();
      expect(looksLikeApiKey(generated.plaintext)).toBe(true);
      expect(generated.displayPrefix).toMatch(/^pxk_[0-9a-f]{8}$/);
      expect(generated.hash).toBe(hashApiKey(generated.plaintext));

      expect(verifyApiKey(generated.plaintext, generated.hash)).toBe(true);
      expect(verifyApiKey("pxk_00000000_" + "A".repeat(43), generated.hash)).toBe(false);
      expect(verifyApiKey("not-a-key", generated.hash)).toBe(false);
    });

    it("throws fail-closed error when API_KEY_PEPPER is missing or too short", () => {
      process.env.API_KEY_PEPPER = "short";
      expect(() => generateApiKey()).toThrow(/API_KEY_PEPPER/);
    });
  });

  describe("Edge Security Config (IP, User-Agent, Origin)", () => {
    it("extracts IPv4 from x-real-ip / x-forwarded-for and collapses IPv6 to /64", () => {
      const h1 = new Headers({ "x-real-ip": "203.0.113.10" });
      expect(getClientIp(h1)).toBe("203.0.113.10");

      const h2 = new Headers({ "x-forwarded-for": "198.51.100.7, 10.0.0.1" });
      expect(getClientIp(h2)).toBe("198.51.100.7");

      const h3 = new Headers({ "x-real-ip": "2001:db8:85a3:1234::8a2e:370:7334" });
      expect(getClientIp(h3)).toBe("2001:db8:85a3:1234::/64");

      expect(getClientIp(new Headers())).toBe("unknown");
    });

    it("blocks empty and scanner User-Agents while allowing browsers and curl", () => {
      expect(isBlockedUserAgent(null)).toBe(true);
      expect(isBlockedUserAgent("   ")).toBe(true);
      expect(isBlockedUserAgent("sqlmap/1.7")).toBe(true);
      expect(isBlockedUserAgent("Mozilla/5.0 Nikto")).toBe(true);

      expect(isBlockedUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64)")).toBe(false);
      expect(isBlockedUserAgent("curl/8.4.0")).toBe(false);
    });

    it("enforces Origin allowlist and allows selfOrigin", () => {
      expect(isAllowedOrigin("http://localhost:3000")).toBe(true);
      expect(isAllowedOrigin("https://evil-phishing.example")).toBe(false);
      expect(isAllowedOrigin("https://pixora.guru", "https://pixora.guru")).toBe(true);
    });
  });
});
