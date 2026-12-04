import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";
import { SignJWT } from "jose";

const { mockFindUnique } = vi.hoisted(() => ({
  mockFindUnique: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: mockFindUnique,
    },
  },
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({
    get: vi.fn(() => undefined),
  })),
}));

import { getJwtKey, verifyAuthToken } from "@/lib/security/jwt-edge";
import {
  hashPassword,
  comparePassword,
  signJwt,
  verifyJwt,
  getCurrentUser,
  buildAuthCookieHeader,
  buildClearCookieHeader,
} from "@/lib/auth";
import { generateDownloadToken, verifyDownloadToken } from "@/lib/download-token";

const VALID_SECRET = "super-secret-jwt-key-for-pixora-unit-tests-2026-32plus";

describe("Authentication, JWT & Download Tokens", () => {
  const originalJwtSecret = process.env.JWT_SECRET;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.JWT_SECRET = VALID_SECRET;
  });

  afterEach(() => {
    if (originalJwtSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalJwtSecret;
    }
  });

  describe("Edge JWT Verification (src/lib/security/jwt-edge.ts)", () => {
    it("throws when JWT_SECRET is missing or shorter than 32 chars (fail-closed)", () => {
      delete process.env.JWT_SECRET;
      expect(() => getJwtKey()).toThrow(/JWT_SECRET/);

      process.env.JWT_SECRET = "too-short-secret";
      expect(() => getJwtKey()).toThrow(/JWT_SECRET/);
    });

    it("signs and verifies a valid HS256 JWT token", async () => {
      const token = await signJwt({ userId: "user-123", email: "studio@pixora.guru" });
      const claims = await verifyAuthToken(token);
      expect(claims).toEqual({ userId: "user-123", email: "studio@pixora.guru" });
      expect(await verifyJwt(token)).toEqual(claims);
    });

    it("rejects tampered, wrong-secret, expired, or non-HS256 tokens", async () => {
      const token = await signJwt({ userId: "user-123", email: "studio@pixora.guru" });

      // Tampered signature
      expect(await verifyAuthToken(token + "tampered")).toBeNull();

      // Signed with different secret
      const wrongSecretToken = await new SignJWT({ userId: "user-123", email: "a@b.com" })
        .setProtectedHeader({ alg: "HS256" })
        .setExpirationTime("1h")
        .sign(new TextEncoder().encode("another-completely-different-secret-key-32-chars"));
      expect(await verifyAuthToken(wrongSecretToken)).toBeNull();

      // Expired token
      const expiredToken = await new SignJWT({ userId: "user-123", email: "a@b.com" })
        .setProtectedHeader({ alg: "HS256" })
        .setExpirationTime(Math.floor(Date.now() / 1000) - 60)
        .sign(getJwtKey());
      expect(await verifyAuthToken(expiredToken)).toBeNull();

      // Algorithm mismatch (HS512 rejected because HS256 is pinned)
      const hs512Token = await new SignJWT({ userId: "user-123", email: "a@b.com" })
        .setProtectedHeader({ alg: "HS512" })
        .setExpirationTime("1h")
        .sign(getJwtKey());
      expect(await verifyAuthToken(hs512Token)).toBeNull();
    });
  });

  describe("Password Hashing & Auth Cookies (src/lib/auth.ts)", () => {
    it("hashes password and compares correctly", async () => {
      const hash = await hashPassword("MyStudioPass!99");
      expect(await comparePassword("MyStudioPass!99", hash)).toBe(true);
      expect(await comparePassword("WrongPass!99", hash)).toBe(false);
    });

    it("builds secure HttpOnly Set-Cookie headers", () => {
      const setHeader = buildAuthCookieHeader("jwt.token.value");
      expect(setHeader).toContain("pixora_token=jwt.token.value");
      expect(setHeader).toContain("HttpOnly");
      expect(setHeader).toContain("SameSite=Lax");
      expect(setHeader).toContain("Path=/");

      const clearHeader = buildClearCookieHeader();
      expect(clearHeader).toContain("pixora_token=;");
      expect(clearHeader).toContain("Max-Age=0");
      expect(clearHeader).toContain("HttpOnly");
    });
  });

  describe("getCurrentUser Session Extraction (Mocked Prisma)", () => {
    const safeUserMock = {
      id: "user-123",
      email: "studio@pixora.guru",
      name: "Vitalii",
      studioName: "Pixora Studio",
      avatarUrl: null,
      logoUrl: null,
      handle: "vitalii",
      subscriptionTier: "PRO",
      subscriptionStatus: "ACTIVE",
      storageUsedBytes: BigInt(1024),
      storageLimitBytes: BigInt(250 * 1024 * 1024 * 1024),
      createdAt: new Date("2026-01-01T00:00:00Z"),
      updatedAt: new Date("2026-01-01T00:00:00Z"),
    };

    it("resolves user from pixora_token HttpOnly cookie", async () => {
      const token = await signJwt({ userId: "user-123", email: "studio@pixora.guru" });
      mockFindUnique.mockResolvedValueOnce(safeUserMock);

      const req = new NextRequest("https://pixora.guru/api/admin/galleries", {
        headers: { cookie: `pixora_token=${token}` },
      });

      const user = await getCurrentUser(req);
      expect(user).toEqual(safeUserMock);
      expect(mockFindUnique).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: "user-123" },
        })
      );
      // Ensure passwordHash is never requested in select projection
      const selectArg = mockFindUnique.mock.calls[0][0].select;
      expect(selectArg.passwordHash).toBeUndefined();
    });

    it("resolves user from Authorization Bearer header when cookie is absent", async () => {
      const token = await signJwt({ userId: "user-123", email: "studio@pixora.guru" });
      mockFindUnique.mockResolvedValueOnce(safeUserMock);

      const req = new NextRequest("https://pixora.guru/api/admin/galleries", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const user = await getCurrentUser(req);
      expect(user?.id).toBe("user-123");
    });

    it("returns null when no credentials or invalid token provided", async () => {
      const reqNoAuth = new NextRequest("https://pixora.guru/api/admin/galleries");
      expect(await getCurrentUser(reqNoAuth)).toBeNull();

      const reqBadToken = new NextRequest("https://pixora.guru/api/admin/galleries", {
        headers: { Authorization: "Bearer invalid.jwt.token" },
      });
      expect(await getCurrentUser(reqBadToken)).toBeNull();
      expect(mockFindUnique).not.toHaveBeenCalled();
    });
  });

  describe("Download Archive Tokens (src/lib/download-token.ts)", () => {
    it("generates and verifies signed download tokens with photoIds", () => {
      const token = generateDownloadToken("gal-1", ["p1", "p2"], 3600);
      const payload = verifyDownloadToken(token);
      expect(payload).not.toBeNull();
      expect(payload?.galleryId).toBe("gal-1");
      expect(payload?.photoIds).toEqual(["p1", "p2"]);
      expect(payload?.allowedUntil).toBeGreaterThan(Math.floor(Date.now() / 1000));
    });

    it("returns null for tampered or expired download tokens", () => {
      const expired = generateDownloadToken("gal-1", undefined, -10);
      expect(verifyDownloadToken(expired)).toBeNull();
      expect(verifyDownloadToken("corrupted.token.string")).toBeNull();
    });
  });
});
