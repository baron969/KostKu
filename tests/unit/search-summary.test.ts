import { describe, expect, it } from "vitest";

import { summarizeSearch } from "@/modules/tenant/lib/search-summary";

describe("summarizeSearch", () => {
  it("falls back to a generic label when nothing is filtered", () => {
    expect(summarizeSearch({})).toBe("Semua kost");
  });

  it("joins keyword, district, type, and facilities", () => {
    expect(
      summarizeSearch({
        query: "cendana",
        districtName: "Padang Utara",
        boardingType: "FEMALE",
        facilityNames: ["Wi-Fi", "AC"],
      }),
    ).toBe("“cendana” · Padang Utara · Kost putri · Wi-Fi, AC");
  });

  it("prettifies a district slug when no name was resolved", () => {
    expect(summarizeSearch({ districtSlug: "padang-utara" })).toBe(
      "padang utara",
    );
  });

  it("formats single and double price bounds", () => {
    expect(summarizeSearch({ minPrice: 500000 })).toBe("dari Rp500.000");
    expect(summarizeSearch({ maxPrice: 1500000 })).toBe("sampai Rp1.500.000");
    expect(
      summarizeSearch({ minPrice: 500000, maxPrice: 1500000 }),
    ).toBe("Rp500.000 sampai Rp1.500.000");
  });

  it("notes availability and price sorting", () => {
    expect(
      summarizeSearch({ availableOnly: true, sort: "price-asc" }),
    ).toBe("hanya yang tersedia · harga termurah");
    expect(summarizeSearch({ sort: "newest" })).toBe("Semua kost");
  });
});
