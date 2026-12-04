import { describe, it, expect } from "vitest";
import { getTierFeatures, TIER_CONFIG } from "@/lib/tier-limits";

describe("tier-limits", () => {
  it("returns default FREE features when null or unknown tier is provided", () => {
    expect(getTierFeatures(null).name).toBe("Старт");
    expect(getTierFeatures(undefined).name).toBe("Старт");
    expect(getTierFeatures("UNKNOWN_TIER").name).toBe("Старт");
  });

  it("returns correct storage limits for each tier", () => {
    const free = getTierFeatures("FREE");
    expect(free.storageGb).toBe(15);
    expect(free.storageLimitBytes).toBe(15 * 1024 * 1024 * 1024);
    expect(free.maxGalleries).toBe(5);
    expect(free.mandatorySystemWatermark).toBe(true);

    const pro = getTierFeatures("PRO");
    expect(pro.storageGb).toBe(250);
    expect(pro.canCustomWatermark).toBe(true);
    expect(pro.canLightroomExport).toBe(true);

    const studio = getTierFeatures("STUDIO");
    expect(studio.storageGb).toBe(1024);
    expect(studio.canRemoveBranding).toBe(true);
    expect(studio.customDomain).toBe(true);
  });

  it("verifies that higher tiers retain larger storage limits", () => {
    expect(TIER_CONFIG.FREE.storageLimitBytes).toBeLessThan(TIER_CONFIG.PRO.storageLimitBytes);
    expect(TIER_CONFIG.PRO.storageLimitBytes).toBeLessThan(TIER_CONFIG.STUDIO.storageLimitBytes);
  });
});
