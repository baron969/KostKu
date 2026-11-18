import { describe, expect, it } from "vitest";

import {
  addMonths,
  computeEndDate,
  intervalsOverlap,
  isValidInterval,
} from "@/modules/booking/lib/date-overlap";

const d = (iso: string) => new Date(`${iso}T00:00:00.000Z`);

describe("intervalsOverlap", () => {
  it("treats back-to-back intervals as non-overlapping [start, end)", () => {
    const a = { startDate: d("2026-01-01"), endDate: d("2026-02-01") };
    const b = { startDate: d("2026-02-01"), endDate: d("2026-03-01") };

    expect(intervalsOverlap(a, b)).toBe(false);
    expect(intervalsOverlap(b, a)).toBe(false);
  });

  it("detects a partial overlap", () => {
    const a = { startDate: d("2026-01-01"), endDate: d("2026-02-01") };
    const b = { startDate: d("2026-01-15"), endDate: d("2026-02-15") };

    expect(intervalsOverlap(a, b)).toBe(true);
    expect(intervalsOverlap(b, a)).toBe(true);
  });

  it("detects a fully contained interval", () => {
    const outer = { startDate: d("2026-01-01"), endDate: d("2026-12-31") };
    const inner = { startDate: d("2026-03-01"), endDate: d("2026-04-01") };

    expect(intervalsOverlap(outer, inner)).toBe(true);
    expect(intervalsOverlap(inner, outer)).toBe(true);
  });

  it("treats identical intervals as overlapping", () => {
    const a = { startDate: d("2026-01-01"), endDate: d("2026-02-01") };
    const b = { startDate: d("2026-01-01"), endDate: d("2026-02-01") };

    expect(intervalsOverlap(a, b)).toBe(true);
  });

  it("does not treat a one-day gap as overlap", () => {
    const a = { startDate: d("2026-01-01"), endDate: d("2026-02-01") };
    const b = { startDate: d("2026-02-02"), endDate: d("2026-03-01") };

    expect(intervalsOverlap(a, b)).toBe(false);
  });
});

describe("isValidInterval", () => {
  it("rejects an interval whose end equals its start", () => {
    expect(
      isValidInterval({ startDate: d("2026-01-01"), endDate: d("2026-01-01") }),
    ).toBe(false);
  });

  it("rejects a reversed interval", () => {
    expect(
      isValidInterval({ startDate: d("2026-02-01"), endDate: d("2026-01-01") }),
    ).toBe(false);
  });

  it("accepts a normal interval", () => {
    expect(
      isValidInterval({ startDate: d("2026-01-01"), endDate: d("2026-02-01") }),
    ).toBe(true);
  });
});

describe("addMonths", () => {
  it("adds whole months", () => {
    expect(addMonths(d("2026-01-15"), 1).toISOString()).toBe(
      d("2026-02-15").toISOString(),
    );
  });

  it("clamps Jan 31 + 1 month to Feb 28 (non-leap)", () => {
    expect(addMonths(d("2026-01-31"), 1).toISOString()).toBe(
      d("2026-02-28").toISOString(),
    );
  });

  it("clamps Jan 31 + 1 month to Feb 29 (leap year)", () => {
    expect(addMonths(d("2028-01-31"), 1).toISOString()).toBe(
      d("2028-02-29").toISOString(),
    );
  });

  it("handles 6 and 12 month durations", () => {
    expect(addMonths(d("2026-01-10"), 6).toISOString()).toBe(
      d("2026-07-10").toISOString(),
    );
    expect(addMonths(d("2026-01-10"), 12).toISOString()).toBe(
      d("2027-01-10").toISOString(),
    );
  });

  it("crosses a year boundary correctly", () => {
    expect(addMonths(d("2026-11-30"), 3).toISOString()).toBe(
      d("2027-02-28").toISOString(),
    );
  });
});

describe("computeEndDate", () => {
  it("derives the end date from a rental duration", () => {
    const start = d("2026-03-01");
    expect(computeEndDate(start, 1).toISOString()).toBe(d("2026-04-01").toISOString());
    expect(computeEndDate(start, 6).toISOString()).toBe(d("2026-09-01").toISOString());
    expect(computeEndDate(start, 12).toISOString()).toBe(d("2027-03-01").toISOString());
  });
});
