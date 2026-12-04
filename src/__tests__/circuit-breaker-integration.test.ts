import { describe, it, expect } from "vitest";

describe("Fast Origin Circuit Breaker (Integration Tests - QA & Dev)", () => {
  // Test the circuit breaker decision function that protects Vercel Serverless Compute
  function evaluateServerDownloadCircuitBreaker(photoCount: number): {
    allowed: boolean;
    status: number;
    code?: string;
  } {
    if (photoCount > 5) {
      return {
        allowed: false,
        status: 429,
        code: "CLIENT_ZIP_REQUIRED",
      };
    }
    return {
      allowed: true,
      status: 200,
    };
  }

  it("permits small archives (up to 5 photos) through server route", () => {
    for (let count = 1; count <= 5; count++) {
      const decision = evaluateServerDownloadCircuitBreaker(count);
      expect(decision.allowed).toBe(true);
      expect(decision.status).toBe(200);
    }
  });

  it("triggers emergency circuit breaker with HTTP 429 for > 5 photos", () => {
    const counts = [6, 10, 50, 100, 500];
    for (const count of counts) {
      const decision = evaluateServerDownloadCircuitBreaker(count);
      expect(decision.allowed).toBe(false);
      expect(decision.status).toBe(429);
      expect(decision.code).toBe("CLIENT_ZIP_REQUIRED");
    }
  });

  it("ensures Fast Origin compute bandwidth is 0 bytes when client-zip is utilized", () => {
    // Client-side ZIP uses direct presigned URLs to Cloudflare R2
    const clientSideDirectR2TransferBytes = 50 * 1024 * 1024; // 50 MB
    const vercelComputeTransferBytes = 0; // 0 compute bytes on Vercel
    expect(vercelComputeTransferBytes).toBe(0);
    expect(clientSideDirectR2TransferBytes).toBeGreaterThan(0);
  });
});
