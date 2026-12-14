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

  it("parses plain and dot-grouped rupiah prices", () => {
    expect(normalizeSearchParams({ minPrice: "500000" }).minPrice).toBe(
      500_000,
    );
    expect(normalizeSearchParams({ maxPrice: "1.500.000" }).maxPrice).toBe(
      1_500_000,
    );
    expect(normalizeSearchParams({ minPrice: 750000 }).minPrice).toBe(750_000);
  });

  it("drops invalid prices and inverted ranges", () => {
    expect(normalizeSearchParams({ minPrice: "abc" }).minPrice).toBeUndefined();
    expect(normalizeSearchParams({ minPrice: "0" }).minPrice).toBeUndefined();
    expect(normalizeSearchParams({ minPrice: "-100" }).minPrice).toBeUndefined();
    expect(normalizeSearchParams({ minPrice: "100.5" }).minPrice).toBeUndefined();
    expect(
      normalizeSearchParams({ minPrice: "2000000", maxPrice: "500000" }),
    ).toEqual({ minPrice: undefined, maxPrice: undefined });
  });

  it("keeps only known boarding types and sorts", () => {
    expect(normalizeSearchParams({ boardingType: "FEMALE" }).boardingType).toBe(
      "FEMALE",
    );
    expect(
      normalizeSearchParams({ boardingType: "ANY" }).boardingType,
    ).toBeUndefined();
    expect(normalizeSearchParams({ sort: "priceAsc" }).sort).toBe("priceAsc");
    expect(normalizeSearchParams({ sort: "priceDesc" }).sort).toBe("priceDesc");
    expect(normalizeSearchParams({ sort: "oldest" }).sort).toBeUndefined();
  });

  it("parses facilities from comma strings and arrays, deduped and validated", () => {
    const wifi = "11111111-1111-4111-8111-111111111111";
    const ac = "22222222-2222-4222-8222-222222222222";
    expect(
      normalizeSearchParams({ facilities: `${wifi},${ac},${wifi},junk` })
        .facilities,
    ).toEqual([wifi, ac]);
    expect(normalizeSearchParams({ facilities: [ac, 42] }).facilities).toEqual(
      [ac],
    );
    expect(normalizeSearchParams({ facilities: "junk" }).facilities).toBe(
      undefined,
    );
  });

  it("treats only true availability as available-only", () => {
    expect(normalizeSearchParams({ availability: "true" }).availableOnly).toBe(
      true,
    );
    expect(normalizeSearchParams({ availability: true }).availableOnly).toBe(
      true,
    );
    expect(
      normalizeSearchParams({ availability: "false" }).availableOnly,
    ).toBeUndefined();
  });

  it("parses and bounds page numbers", () => {
    expect(normalizeSearchParams({ page: "3" }).page).toBe(3);
    expect(normalizeSearchParams({ page: 2 }).page).toBe(2);
    expect(normalizeSearchParams({ page: "0" }).page).toBeUndefined();
    expect(normalizeSearchParams({ page: "-1" }).page).toBeUndefined();
    expect(normalizeSearchParams({ page: "abc" }).page).toBeUndefined();
  });
});
