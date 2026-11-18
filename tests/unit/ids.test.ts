import { describe, expect, it } from "vitest";

import { generateBookingCode, generateInvoiceNumber } from "@/lib/ids";

describe("generateBookingCode", () => {
  it("follows the BK-YYMM-XXXXXX format", () => {
    const code = generateBookingCode(new Date("2026-03-15T00:00:00.000Z"));
    expect(code).toMatch(/^BK-2603-[A-Z2-9]{6}$/);
  });

  it("derives the month segment from the supplied date", () => {
    expect(generateBookingCode(new Date("2027-12-01T00:00:00.000Z"))).toMatch(
      /^BK-2712-/,
    );
  });

  it("produces unique values across many calls", () => {
    const now = new Date("2026-03-15T00:00:00.000Z");
    const codes = new Set(
      Array.from({ length: 500 }, () => generateBookingCode(now)),
    );
    // 6 chars from a 32-symbol alphabet → collisions are extremely unlikely.
    expect(codes.size).toBe(500);
  });

  it("never emits ambiguous characters (I, O, 0, 1)", () => {
    const now = new Date("2026-03-15T00:00:00.000Z");
    for (let i = 0; i < 200; i += 1) {
      const suffix = generateBookingCode(now).split("-")[2];
      expect(suffix).not.toMatch(/[IO01]/);
    }
  });
});

describe("generateInvoiceNumber", () => {
  it("follows the INV-YYMM-XXXXXX format", () => {
    expect(generateInvoiceNumber(new Date("2026-07-09T00:00:00.000Z"))).toMatch(
      /^INV-2607-[A-Z2-9]{6}$/,
    );
  });

  it("produces unique values across many calls", () => {
    const now = new Date("2026-07-09T00:00:00.000Z");
    const numbers = new Set(
      Array.from({ length: 500 }, () => generateInvoiceNumber(now)),
    );
    expect(numbers.size).toBe(500);
  });
});
