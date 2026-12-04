import { describe, it, expect } from "vitest";
import {
  slugify,
  validateHandle,
  validateGallerySlug,
  RESERVED_HANDLES,
} from "@/lib/slugs";

describe("slugify", () => {
  it("translates Cyrillic (Ukrainian/Russian) to Latin slug", () => {
    expect(slugify("Весільна фотосесія")).toBe("vesilna-fotosesiya");
    expect(slugify("Київ та Львів 2026")).toBe("kyyiv-ta-lviv-2026");
    expect(slugify("Ґанок і Їжак")).toBe("ganok-i-yizhak");
  });

  it("handles whitespace and special characters correctly", () => {
    expect(slugify("  Hello   World!!  ")).toBe("hello-world");
    expect(slugify("Summer_Vibes-2026")).toBe("summer_vibes-2026");
    expect(slugify("!@#$%^&*()")).toBe("");
  });

  it("returns empty string for empty or nullish input", () => {
    expect(slugify("")).toBe("");
  });
});

describe("validateHandle", () => {
  it("accepts valid alphanumeric handles", () => {
    expect(validateHandle("photographer").valid).toBe(true);
    expect(validateHandle("john_doe-99").valid).toBe(true);
    expect(validateHandle("alex123").valid).toBe(true);
  });

  it("rejects reserved handles", () => {
    for (const reserved of Array.from(RESERVED_HANDLES).slice(0, 5)) {
      const result = validateHandle(reserved);
      expect(result.valid).toBe(false);
      expect(result.error).toContain("зарезервовано");
    }
  });

  it("rejects handles shorter than 3 or longer than 30 characters", () => {
    expect(validateHandle("ab").valid).toBe(false);
    expect(validateHandle("a".repeat(31)).valid).toBe(false);
  });

  it("rejects handles with invalid characters or leading/trailing symbols", () => {
    expect(validateHandle("-photographer").valid).toBe(false);
    expect(validateHandle("photographer_").valid).toBe(false);
    expect(validateHandle("photo grapher").valid).toBe(false);
    expect(validateHandle("photo@grapher").valid).toBe(false);
  });
});

describe("validateGallerySlug", () => {
  it("accepts valid gallery slugs", () => {
    expect(validateGallerySlug("wedding-2026").valid).toBe(true);
    expect(validateGallerySlug("anna-and-mark").valid).toBe(true);
  });

  it("rejects slugs that are too short (< 2) or too long (> 80)", () => {
    expect(validateGallerySlug("a").valid).toBe(false);
    expect(validateGallerySlug("a".repeat(81)).valid).toBe(false);
  });

  it("rejects slugs with spaces or invalid characters", () => {
    expect(validateGallerySlug("my wedding").valid).toBe(false);
    expect(validateGallerySlug("wedding!").valid).toBe(false);
  });
});
