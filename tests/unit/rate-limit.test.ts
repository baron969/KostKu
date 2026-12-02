import { describe, expect, it, beforeEach } from "vitest";

import {
  checkRateLimit,
  clearAllRateLimits,
  consumeRateLimit,
  recordFailure,
  resetRateLimit,
} from "@/lib/rate-limit";

describe("rate-limit", () => {
  beforeEach(() => {
    clearAllRateLimits();
  });

  it("allows attempts under the limit and blocks at the limit", () => {
    const key = "login:test";
    const windowMs = 60_000;
    const now = 1_000_000;

    for (let i = 0; i < 5; i += 1) {
      expect(checkRateLimit(key, 5, windowMs, now).allowed).toBe(true);
      recordFailure(key, windowMs, now);
    }

    const blocked = checkRateLimit(key, 5, windowMs, now);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBe(60);
  });

  it("resets after a successful attempt", () => {
    const key = "login:reset";
    const windowMs = 60_000;
    const now = 2_000_000;

    recordFailure(key, windowMs, now);
    resetRateLimit(key);

    expect(checkRateLimit(key, 1, windowMs, now).allowed).toBe(true);
  });

  it("expires the window", () => {
    const key = "login:expiry";
    const windowMs = 1_000;
    const now = 3_000_000;

    recordFailure(key, windowMs, now);

    expect(checkRateLimit(key, 1, windowMs, now + 999).allowed).toBe(false);
    expect(checkRateLimit(key, 1, windowMs, now + 1_001).allowed).toBe(true);
  });

  it("counts every request with consumeRateLimit", () => {
    const key = "email:test";
    const now = 4_000_000;

    expect(consumeRateLimit(key, 2, 60_000, now).allowed).toBe(true);
    expect(consumeRateLimit(key, 2, 60_000, now).allowed).toBe(true);
    expect(consumeRateLimit(key, 2, 60_000, now).allowed).toBe(false);
  });
});
