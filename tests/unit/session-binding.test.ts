import { describe, expect, it } from "vitest";

import { isUserAgentBound } from "@/lib/session-binding";

const UA_A =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36";
const UA_B =
  "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/121 Mobile Safari/537.36";

describe("isUserAgentBound (session hijacking check)", () => {
  it("accepts the same user-agent that created the session", () => {
    expect(isUserAgentBound(UA_A, UA_A)).toBe(true);
  });

  it("rejects a session cookie replayed from another browser or device", () => {
    expect(isUserAgentBound(UA_A, UA_B)).toBe(false);
    expect(isUserAgentBound(UA_B, UA_A)).toBe(false);
  });

  it("keeps legacy sessions without a recorded user-agent valid", () => {
    expect(isUserAgentBound(null, UA_A)).toBe(true);
    expect(isUserAgentBound(undefined, UA_A)).toBe(true);
    expect(isUserAgentBound("", UA_A)).toBe(true);
  });

  it("fails closed when a recorded session arrives without a user-agent", () => {
    expect(isUserAgentBound(UA_A, null)).toBe(false);
    expect(isUserAgentBound(UA_A, undefined)).toBe(false);
    expect(isUserAgentBound(UA_A, "")).toBe(false);
  });
});
