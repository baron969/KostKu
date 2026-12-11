import { describe, expect, it } from "vitest";

import { normalizeSearchParams } from "@/lib/search-params";

describe("normalizeSearchParams", () => {
  it("trims and keeps valid values", () => {
    expect(
      normalizeSearchParams({ q: "  cendana  ", district: " padang-utara " }),
    ).toEqual({ q: "cendana", district: "padang-utara" });
  });

  it("drops empty and whitespace-only values", () => {
    expect(normalizeSearchParams({ q: "   ", district: "" })).toEqual({
      q: undefined,
      district: undefined,
    });
  });

  it("drops an oversized keyword but keeps a valid district", () => {
    expect(
      normalizeSearchParams({ q: "a".repeat(101), district: "padang-barat" }),
    ).toEqual({ q: undefined, district: "padang-barat" });
  });

  it("accepts a keyword at the 100 character limit", () => {
    const q = "a".repeat(100);
    expect(normalizeSearchParams({ q }).q).toBe(q);
  });

  it("rejects district values that are not slugs", () => {
    for (const district of [
      "Padang Utara",
      "padang_utara",
      "padang-utara' OR 1=1",
      "-padang",
      "padang-",
    ]) {
      expect(normalizeSearchParams({ district }).district).toBeUndefined();
    }
  });

  it("returns undefined for missing input", () => {
    expect(normalizeSearchParams({})).toEqual({
      q: undefined,
      district: undefined,
    });
  });
});
