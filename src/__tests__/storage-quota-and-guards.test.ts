import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";

const {
  mockUserFindUniqueOrThrow,
  mockUserFindUnique,
  mockUserUpdate,
  mockGalleryFindUnique,
  mockPhotoAggregate,
  mockExecuteRaw,
  mockGetPublicUrl,
  mockGetPresignedDownloadUrl,
} = vi.hoisted(() => ({
  mockUserFindUniqueOrThrow: vi.fn(),
  mockUserFindUnique: vi.fn(),
  mockUserUpdate: vi.fn(),
  mockGalleryFindUnique: vi.fn(),
  mockPhotoAggregate: vi.fn(),
  mockExecuteRaw: vi.fn(),
  mockGetPublicUrl: vi.fn(),
  mockGetPresignedDownloadUrl: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUniqueOrThrow: mockUserFindUniqueOrThrow,
      findUnique: mockUserFindUnique,
      update: mockUserUpdate,
    },
    gallery: {
      findUnique: mockGalleryFindUnique,
    },
    photo: {
      aggregate: mockPhotoAggregate,
    },
    $executeRaw: mockExecuteRaw,
  },
}));

vi.mock("@/lib/s3", () => ({
  getPublicUrl: mockGetPublicUrl,
  getPresignedDownloadUrl: mockGetPresignedDownloadUrl,
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ get: vi.fn(() => undefined) })),
}));

import {
  assertStorageQuota,
  incrementStorageUsage,
  decrementStorageUsage,
  getStorageQuotaInfo,
  recalculateUserStorage,
  canUploadFile,
} from "@/lib/storage-quota";
import { requireGalleryOwner, requireAuth } from "@/lib/guards";
import { signJwt } from "@/lib/auth";
import { ApiError } from "@/lib/api-error";
import { GET as getClientGalleryByToken } from "@/app/api/client/g/[accessToken]/route";

const GB = BigInt(1024 * 1024 * 1024);

describe("Storage Quotas, Ownership Guards & Gallery Access", () => {
  const originalJwtSecret = process.env.JWT_SECRET;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.JWT_SECRET = "super-secret-jwt-key-for-pixora-unit-tests-2026-32plus";
  });

  afterEach(() => {
    if (originalJwtSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalJwtSecret;
    }
  });

  describe("Storage Quota Calculations (src/lib/storage-quota.ts)", () => {
    it("allows upload within FREE 15 GB tier and rejects overflow with 403", async () => {
      mockUserFindUniqueOrThrow.mockResolvedValue({
        storageUsedBytes: BigInt(14) * GB,
        subscriptionTier: "FREE",
        subscriptionStatus: "ACTIVE",
      });

      // 500 MB fits inside remaining 1 GB
      await expect(assertStorageQuota("u1", 500 * 1024 * 1024)).resolves.toBeUndefined();

      // 2 GB overflows 15 GB limit -> ApiError 403
      await expect(assertStorageQuota("u1", BigInt(2) * GB)).rejects.toMatchObject({
        statusCode: 403,
      });
    });

    it("rejects non-positive incoming file sizes with 400", async () => {
      mockUserFindUniqueOrThrow.mockResolvedValue({
        storageUsedBytes: BigInt(0),
        subscriptionTier: "FREE",
        subscriptionStatus: "ACTIVE",
      });

      await expect(assertStorageQuota("u1", 0)).rejects.toMatchObject({ statusCode: 400 });
      await expect(assertStorageQuota("u1", -100)).rejects.toMatchObject({ statusCode: 400 });
    });

    it("falls back to FREE 15 GB cap when a paid subscription is CANCELED or PAST_DUE", async () => {
      mockUserFindUniqueOrThrow.mockResolvedValue({
        storageUsedBytes: BigInt(14) * GB,
        subscriptionTier: "STUDIO",
        subscriptionStatus: "PAST_DUE",
      });

      // Despite STUDIO tier, inactive status caps user to 15 GB
      await expect(assertStorageQuota("u1", BigInt(2) * GB)).rejects.toBeInstanceOf(ApiError);

      // Active STUDIO user gets full 1 TB
      mockUserFindUniqueOrThrow.mockResolvedValue({
        storageUsedBytes: BigInt(500) * GB,
        subscriptionTier: "STUDIO",
        subscriptionStatus: "ACTIVE",
      });
      await expect(assertStorageQuota("u1", BigInt(100) * GB)).resolves.toBeUndefined();
    });

    it("increments and safely decrements storage usage (ignoring non-positive deltas)", async () => {
      await incrementStorageUsage("u1", 0);
      expect(mockUserUpdate).not.toHaveBeenCalled();

      await incrementStorageUsage("u1", 2048);
      expect(mockUserUpdate).toHaveBeenCalledWith({
        where: { id: "u1" },
        data: { storageUsedBytes: { increment: BigInt(2048) } },
      });

      await decrementStorageUsage("u1", -5);
      expect(mockExecuteRaw).not.toHaveBeenCalled();

      await decrementStorageUsage("u1", 1024);
      expect(mockExecuteRaw).toHaveBeenCalledTimes(1);
    });

    it("computes quota percentage, clamps negative availableBytes to 0, and reconciles total", async () => {
      mockUserFindUniqueOrThrow.mockResolvedValueOnce({
        storageUsedBytes: BigInt(6) * GB,
        storageLimitBytes: BigInt(5) * GB,
        subscriptionTier: "FREE",
      });

      const info = await getStorageQuotaInfo("u1");
      expect(info.availableBytes).toBe(BigInt(0));
      expect(info.usedPercent).toBe(120);
      expect(info.tier).toBe("FREE");

      mockPhotoAggregate.mockResolvedValueOnce({ _sum: { fileSize: 123456 } });
      mockUserUpdate.mockResolvedValueOnce({});
      const recalculated = await recalculateUserStorage("u1");
      expect(recalculated).toBe(BigInt(123456));
      expect(mockUserUpdate).toHaveBeenCalledWith({
        where: { id: "u1" },
        data: { storageUsedBytes: BigInt(123456) },
      });
    });

    it("canUploadFile returns false for unknown user and respects active tier limits", async () => {
      mockUserFindUnique.mockResolvedValueOnce(null);
      expect(await canUploadFile("missing", 100)).toBe(false);

      mockUserFindUnique.mockResolvedValueOnce({
        storageUsedBytes: BigInt(249) * GB,
        storageLimitBytes: BigInt(250) * GB,
        subscriptionTier: "PRO",
        subscriptionStatus: "ACTIVE",
      });
      expect(await canUploadFile("u1", 500 * 1024 * 1024)).toBe(true);
    });
  });

  describe("Ownership & Auth Guards (src/lib/guards.ts)", () => {
    const ownerUser = {
      id: "owner-1",
      email: "owner@pixora.guru",
      name: "Owner",
      studioName: "Studio",
      avatarUrl: null,
      logoUrl: null,
      handle: "owner",
      subscriptionTier: "PRO",
      subscriptionStatus: "ACTIVE",
      storageUsedBytes: BigInt(0),
      storageLimitBytes: BigInt(250) * GB,
      stripeCustomerId: "cus_123",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    it("requireGalleryOwner enforces 401 -> 404 -> 403 -> 200 ownership flow", async () => {
      // 401 when unauthenticated
      const unauthReq = new NextRequest("https://pixora.guru/api/admin/galleries/g1");
      await expect(requireGalleryOwner(unauthReq, "g1")).rejects.toMatchObject({ statusCode: 401 });

      const token = await signJwt({ userId: "owner-1", email: "owner@pixora.guru" });
      const authReq = new NextRequest("https://pixora.guru/api/admin/galleries/g1", {
        headers: { cookie: `pixora_token=${token}` },
      });

      // 404 when gallery does not exist
      mockUserFindUnique.mockResolvedValueOnce(ownerUser);
      mockGalleryFindUnique.mockResolvedValueOnce(null);
      await expect(requireGalleryOwner(authReq, "g1")).rejects.toMatchObject({ statusCode: 404 });

      // 403 when gallery belongs to someone else
      mockUserFindUnique.mockResolvedValueOnce(ownerUser);
      mockGalleryFindUnique.mockResolvedValueOnce({
        id: "g1",
        userId: "other-photographer",
        title: "Foreign Gallery",
        status: "ACTIVE",
        maxSelectionCount: null,
      });
      await expect(requireGalleryOwner(authReq, "g1")).rejects.toMatchObject({ statusCode: 403 });

      // Success when owner matches
      mockUserFindUnique.mockResolvedValueOnce(ownerUser);
      mockGalleryFindUnique.mockResolvedValueOnce({
        id: "g1",
        userId: "owner-1",
        title: "My Wedding",
        status: "ACTIVE",
        maxSelectionCount: 50,
      });
      const ctx = await requireGalleryOwner(authReq, "g1");
      expect(ctx.user.id).toBe("owner-1");
      expect(ctx.gallery.id).toBe("g1");
    });

    it("requireAuth validates Bearer/cookie token and loads BillingUser", async () => {
      const token = await signJwt({ userId: "owner-1", email: "owner@pixora.guru" });
      mockUserFindUnique.mockResolvedValueOnce(ownerUser);

      const req = new NextRequest("https://pixora.guru/api/admin/billing/status", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const billingUser = await requireAuth(req);
      expect(billingUser.stripeCustomerId).toBe("cus_123");

      // Deleted user -> 401
      mockUserFindUnique.mockResolvedValueOnce(null);
      await expect(requireAuth(req)).rejects.toMatchObject({ statusCode: 401 });
    });
  });

  describe("Client Gallery Access Route Integration (GET /api/client/g/[accessToken])", () => {
    it("returns 404 for missing or DRAFT galleries", async () => {
      mockGalleryFindUnique.mockResolvedValueOnce(null);
      const req = new NextRequest("https://pixora.guru/api/client/g/missing-token");
      const resMissing = await getClientGalleryByToken(req, {
        params: Promise.resolve({ accessToken: "missing-token" }),
      });
      expect(resMissing.status).toBe(404);

      mockGalleryFindUnique.mockResolvedValueOnce({
        id: "g-draft",
        status: "DRAFT",
      });
      const resDraft = await getClientGalleryByToken(req, {
        params: Promise.resolve({ accessToken: "draft-token" }),
      });
      expect(resDraft.status).toBe(404);
    });

    it("returns sanitized client photos (without masterKey) and computes selection limits", async () => {
      mockGetPublicUrl.mockImplementation((key: string) => `https://cdn.pixora.guru/${key}`);
      mockGalleryFindUnique.mockResolvedValueOnce({
        id: "g-live",
        title: "Autumn Love Story",
        clientName: "Anna & Max",
        shootDate: new Date("2026-10-10T00:00:00Z"),
        mode: "PROOFING",
        status: "ACTIVE",
        maxSelectionCount: 10,
        isSelectionLocked: false,
        allowDownload: true,
        createdAt: new Date("2026-10-11T00:00:00Z"),
        selections: [{ photoIds: ["p1", "p2"] }],
        photos: [
          {
            id: "p1",
            previewKey: "galleries/g-live/previews/p1.webp",
            thumbKey: "galleries/g-live/thumbs/p1.webp",
            width: 2048,
            height: 1365,
            isSelected: true,
            clientComment: "Favorite",
            sortOrder: 0,
          },
        ],
        user: {
          name: "Vitalii",
          studioName: "Pixora Studio",
          logoUrl: null,
          avatarUrl: null,
          reviews: [{ rating: 5 }, { rating: 4 }],
        },
      });

      const req = new NextRequest("https://pixora.guru/api/client/g/valid-token-123");
      const res = await getClientGalleryByToken(req, {
        params: Promise.resolve({ accessToken: "valid-token-123" }),
      });

      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.stats).toEqual({ totalPhotos: 1, selectedCount: 1 });
      expect(json.photographer).toEqual({ name: "Vitalii", studioName: "Pixora Studio" });
      expect(json.photos[0].previewUrl).toBe("https://cdn.pixora.guru/galleries/g-live/previews/p1.webp");
      expect(json.photos[0].masterKey).toBeUndefined();
    });
  });
});
