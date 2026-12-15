import { describe, expect, it } from "vitest";

import {
  createReportSchema,
  reportDecisionSchema,
} from "@/modules/reports/schemas/report.schema";
import { getReportCategoryLabel } from "@/modules/reports/lib/report-options";

describe("createReportSchema", () => {
  it("accepts a report with a known category", () => {
    expect(
      createReportSchema.safeParse({
        propertyId: "p1",
        category: "foto_tidak_sesuai",
        title: "",
        description: "Foto kamar berbeda dari kondisi asli di lapangan.",
      }).success,
    ).toBe(true);
  });

  it("rejects unknown categories and short descriptions", () => {
    expect(
      createReportSchema.safeParse({
        propertyId: "p1",
        category: "spam",
        description: "Deskripsi yang cukup panjang untuk lolos.",
      }).success,
    ).toBe(false);
    expect(
      createReportSchema.safeParse({
        propertyId: "p1",
        category: "lainnya",
        description: "pendek",
      }).success,
    ).toBe(false);
  });
});

describe("reportDecisionSchema", () => {
  it("requires a note with the decision", () => {
    expect(
      reportDecisionSchema.safeParse({ status: "RESOLVED", note: "  " })
        .success,
    ).toBe(false);
    expect(
      reportDecisionSchema.safeParse({
        status: "RESOLVED",
        note: "Foto sudah diperbarui pemilik.",
      }).success,
    ).toBe(true);
  });

  it("does not allow reopening to OPEN through the decision form", () => {
    expect(
      reportDecisionSchema.safeParse({ status: "OPEN", note: "catatan" })
        .success,
    ).toBe(false);
  });
});

describe("getReportCategoryLabel", () => {
  it("labels known values and falls back to the raw stored value", () => {
    expect(getReportCategoryLabel("harga_berbeda")).toBe("Harga berbeda");
    expect(getReportCategoryLabel("custom_lama")).toBe("custom_lama");
  });
});
