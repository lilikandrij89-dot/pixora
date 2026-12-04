import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const {
  mockS3Send,
  mockGetSignedUrl,
  mockRedisLimit,
} = vi.hoisted(() => ({
  mockS3Send: vi.fn(),
  mockGetSignedUrl: vi.fn(),
  mockRedisLimit: vi.fn(),
}));

vi.mock("@aws-sdk/client-s3", () => {
  class S3Client {
    send = mockS3Send;
  }
  class PutObjectCommand {
    constructor(public input: Record<string, unknown>) {}
  }
  class GetObjectCommand {
    constructor(public input: Record<string, unknown>) {}
  }
  class DeleteObjectCommand {
    constructor(public input: Record<string, unknown>) {}
  }
  class HeadObjectCommand {
    constructor(public input: Record<string, unknown>) {}
  }
  return {
    S3Client,
    PutObjectCommand,
    GetObjectCommand,
    DeleteObjectCommand,
    HeadObjectCommand,
  };
});

vi.mock("@aws-sdk/s3-request-presigner", () => ({
  getSignedUrl: mockGetSignedUrl,
}));

vi.mock("stripe", () => {
  class StripeMock {
    constructor(public apiKey: string, public config: unknown) {}
  }
  return { default: StripeMock };
});

vi.mock("@upstash/redis", () => {
  class RedisMock {
    constructor(public config: unknown) {}
  }
  return { Redis: RedisMock };
});

vi.mock("@upstash/ratelimit", () => {
  class RatelimitMock {
    static slidingWindow = vi.fn((requests: number, window: string) => ({ requests, window }));
    constructor(public config: { prefix: string }) {}
    limit = (key: string) => mockRedisLimit(this.config.prefix, key);
  }
  return { Ratelimit: RatelimitMock };
});

describe("S3/R2 Storage, Stripe Plans & Upstash Rate Limiter (Mocked External SDKs)", () => {
  const savedEnv = { ...process.env };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    process.env.S3_ENDPOINT = "https://mock-account.r2.cloudflarestorage.com";
    process.env.S3_ACCESS_KEY_ID = "mock-access-key";
    process.env.S3_SECRET_ACCESS_KEY = "mock-secret-key";
    process.env.S3_BUCKET_NAME = "pixora-test-bucket";
    process.env.S3_PUBLIC_DOMAIN = "https://cdn.pixora.guru";
    process.env.STRIPE_SECRET_KEY = "sk_test_mocked_stripe_key";
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    delete process.env.KV_REST_API_URL;
    delete process.env.KV_REST_API_TOKEN;
  });

  afterEach(() => {
    process.env = { ...savedEnv };
  });

  describe("Cloudflare R2 / S3 Helpers (src/lib/s3.ts)", () => {
    it("generates presigned upload URL with strict ContentType and bucket", async () => {
      mockGetSignedUrl.mockResolvedValueOnce("https://r2.signed/upload-url");
      const s3 = await import("@/lib/s3");

      const url = await s3.getPresignedUploadUrl("galleries/g1/masters/p1.jpg", "image/jpeg", 1800);
      expect(url).toBe("https://r2.signed/upload-url");
      expect(mockGetSignedUrl).toHaveBeenCalledTimes(1);

      const [, command, options] = mockGetSignedUrl.mock.calls[0];
      expect(command.input).toEqual({
        Bucket: "pixora-test-bucket",
        Key: "galleries/g1/masters/p1.jpg",
        ContentType: "image/jpeg",
      });
      expect(options).toEqual({ expiresIn: 1800 });
    });

    it("encodes Unicode filenames per RFC 5987 in presigned download URLs", async () => {
      mockGetSignedUrl.mockResolvedValueOnce("https://r2.signed/download-url");
      const s3 = await import("@/lib/s3");

      const url = await s3.getPresignedDownloadUrl("galleries/g1/masters/p1.jpg", "Весілля 01.jpg");
      expect(url).toBe("https://r2.signed/download-url");

      const [, command] = mockGetSignedUrl.mock.calls[0];
      expect(command.input.ResponseContentDisposition).toContain("attachment;");
      expect(command.input.ResponseContentDisposition).toContain(
        `filename*=UTF-8''${encodeURIComponent("Весілля 01.jpg")}`
      );
    });

    it("generates immutable cached view URLs and resolves public CDN URLs", async () => {
      mockGetSignedUrl.mockResolvedValueOnce("https://r2.signed/view-url");
      const s3 = await import("@/lib/s3");

      const viewUrl = await s3.getPresignedViewUrl("galleries/g1/previews/p1.webp");
      expect(viewUrl).toBe("https://r2.signed/view-url");
      const [, command] = mockGetSignedUrl.mock.calls[0];
      expect(command.input.ResponseCacheControl).toBe("public, max-age=31536000, immutable");

      expect(s3.getPublicUrl("galleries/g1/previews/p1.webp")).toBe(
        "https://cdn.pixora.guru/galleries/g1/previews/p1.webp"
      );

      delete process.env.S3_PUBLIC_DOMAIN;
      expect(s3.getPublicUrl("galleries/g1/previews/p1.webp")).toBeNull();
    });

    it("uploads buffers with immutable cache control and deletes objects", async () => {
      const s3 = await import("@/lib/s3");

      mockS3Send.mockResolvedValueOnce({});
      await s3.uploadBufferToS3(Buffer.from("webp-bytes"), "galleries/g1/previews/p1.webp", "image/webp");
      const putCmd = mockS3Send.mock.calls[0][0];
      expect(putCmd.input).toMatchObject({
        Bucket: "pixora-test-bucket",
        Key: "galleries/g1/previews/p1.webp",
        ContentType: "image/webp",
        ContentLength: 10,
        CacheControl: "public, max-age=31536000, immutable",
      });

      mockS3Send.mockResolvedValueOnce({});
      await s3.deleteS3Object("galleries/g1/previews/p1.webp");
      const delCmd = mockS3Send.mock.calls[1][0];
      expect(delCmd.input).toEqual({
        Bucket: "pixora-test-bucket",
        Key: "galleries/g1/previews/p1.webp",
      });
    });
  });

  describe("Stripe Configuration & Status Mapping (src/lib/stripe.ts)", () => {
    it("maps all Stripe subscription statuses and resolves plans", async () => {
      const { mapStripeStatus, getPlanByKey, PLANS, FREE_STORAGE_LIMIT_BYTES } = await import(
        "@/lib/stripe"
      );

      expect(mapStripeStatus("active")).toBe("ACTIVE");
      expect(mapStripeStatus("trialing")).toBe("TRIALING");
      expect(mapStripeStatus("past_due")).toBe("PAST_DUE");
      expect(mapStripeStatus("unpaid")).toBe("PAST_DUE");
      expect(mapStripeStatus("canceled")).toBe("CANCELED");
      expect(mapStripeStatus("incomplete_expired")).toBe("CANCELED");

      expect(getPlanByKey("PRO")?.storageLimitBytes).toBe(BigInt(250) * BigInt(1024 * 1024 * 1024));
      expect(getPlanByKey("STUDIO")?.storageLimitBytes).toBe(BigInt(1024) * BigInt(1024 * 1024 * 1024));
      expect(getPlanByKey("UNKNOWN_TIER")).toBeNull();
      expect(FREE_STORAGE_LIMIT_BYTES).toBe(BigInt(15) * BigInt(1024 * 1024 * 1024));
      expect(PLANS.PRO.name).toBe("Pro");
    });
  });

  describe("Upstash Distributed Rate Limiter (src/lib/security/rate-limit.ts)", () => {
    it("returns null gracefully when Upstash Redis env vars are absent", async () => {
      const rl = await import("@/lib/security/rate-limit");
      expect(rl.isRateLimitConfigured).toBe(false);
      expect(await rl.checkRateLimit("127.0.0.1", "/api/auth/login")).toBeNull();
    });

    it("applies upload rule to photo routes and fail-closed policy to auth routes", async () => {
      process.env.UPSTASH_REDIS_REST_URL = "https://mock-upstash.example.com";
      process.env.UPSTASH_REDIS_REST_TOKEN = "mock-token";

      const rl = await import("@/lib/security/rate-limit");
      expect(rl.isRateLimitConfigured).toBe(true);

      // Upload path -> uses only upload rule
      mockRedisLimit.mockResolvedValueOnce({
        success: true,
        limit: 100,
        remaining: 99,
        reset: Date.now() + 10_000,
      });
      const uploadRes = await rl.checkRateLimit("1.2.3.4", "/api/admin/galleries/g1/photos/complete");
      expect(uploadRes?.allowed).toBe(true);
      expect(uploadRes?.limit).toBe(100);
      expect(mockRedisLimit).toHaveBeenCalledWith("pixora:rl:upload", "upload:1.2.3.4");

      // Auth path with Redis backend outage -> fail-closed denies request
      mockRedisLimit.mockRejectedValue(new Error("Redis timeout"));
      const authOutage = await rl.checkRateLimit("1.2.3.4", "/api/auth/login");
      expect(authOutage?.allowed).toBe(false);
    });
  });
});
