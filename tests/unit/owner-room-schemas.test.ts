import { describe, expect, it } from "vitest";

import {
  parseIndexedFormRows,
  propertyRuleRowSchema,
  rentalOptionRowSchema,
  roomCoreSchema,
  tenantLeaseSchema,
} from "@/modules/owner/schemas/owner.schema";

describe("rentalOptionRowSchema", () => {
  it("accepts a valid row", () => {
    expect(
      rentalOptionRowSchema.safeParse({
        durationMonths: 12,
        price: 7_800_000,
        dpAmount: 850_000,
        isActive: true,
      }).success,
    ).toBe(true);
  });

  it("rejects a deposit larger than the price", () => {
    const parsed = rentalOptionRowSchema.safeParse({
      durationMonths: 1,
      price: 850_000,
      dpAmount: 900_000,
      isActive: true,
    });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(parsed.error.issues[0]?.path).toEqual(["dpAmount"]);
    }
  });

  it("rejects zero price and out-of-range durations", () => {
    expect(
      rentalOptionRowSchema.safeParse({
        durationMonths: 1,
        price: 0,
        dpAmount: 0,
        isActive: true,
      }).success,
    ).toBe(false);
    expect(
      rentalOptionRowSchema.safeParse({
        durationMonths: 61,
        price: 1000,
        dpAmount: 0,
        isActive: true,
      }).success,
    ).toBe(false);
  });
});

describe("roomCoreSchema", () => {
  it("turns an empty description into undefined", () => {
    const parsed = roomCoreSchema.safeParse({
      propertyId: "p1",
      name: "Kamar Standard",
      description: "   ",
      unitCount: 3,
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.description).toBeUndefined();
  });

  it("bounds the unit count", () => {
    expect(
      roomCoreSchema.safeParse({
        propertyId: "p1",
        name: "Kamar Standard",
        description: "",
        unitCount: -1,
      }).success,
    ).toBe(false);
    expect(
      roomCoreSchema.safeParse({
        propertyId: "p1",
        name: "Kamar Standard",
        description: "",
        unitCount: 201,
      }).success,
    ).toBe(false);
  });
});

describe("propertyRuleRowSchema", () => {
  it("rejects blank title or description", () => {
    expect(
      propertyRuleRowSchema.safeParse({
        title: "",
        description: "Isi",
        isActive: true,
      }).success,
    ).toBe(false);
    expect(
      propertyRuleRowSchema.safeParse({
        title: "Jam malam",
        description: " ",
        isActive: true,
      }).success,
    ).toBe(false);
  });
});

describe("tenantLeaseSchema", () => {
  it("accepts a valid half-open period", () => {
    expect(
      tenantLeaseSchema.safeParse({
        tenantId: "t1",
        roomUnitId: "u1",
        startDate: "2026-01-01",
        endDate: "2026-07-01",
      }).success,
    ).toBe(true);
  });

  it("rejects end on or before start", () => {
    expect(
      tenantLeaseSchema.safeParse({
        tenantId: "t1",
        roomUnitId: "u1",
        startDate: "2026-07-01",
        endDate: "2026-07-01",
      }).success,
    ).toBe(false);
    expect(
      tenantLeaseSchema.safeParse({
        tenantId: "t1",
        roomUnitId: "u1",
        startDate: "2026-07-01",
        endDate: "2026-01-01",
      }).success,
    ).toBe(false);
  });

  it("rejects malformed calendar dates", () => {
    expect(
      tenantLeaseSchema.safeParse({
        tenantId: "t1",
        roomUnitId: "u1",
        startDate: "2026-02-30",
        endDate: "2026-07-01",
      }).success,
    ).toBe(false);
  });
});

describe("parseIndexedFormRows", () => {
  it("collects rows by index in order, with absent checkboxes missing", () => {
    const formData = new FormData();
    formData.append("rentalPrice_1", "7800000");
    formData.append("rentalDuration_1", "12");
    formData.append("rentalDuration_0", "1");
    formData.append("rentalPrice_0", "850000");
    formData.append("rentalActive_0", "on");
    formData.append("unrelated", "x");

    expect(
      parseIndexedFormRows(formData, {
        duration: "rentalDuration",
        price: "rentalPrice",
        dp: "rentalDp",
        active: "rentalActive",
      }),
    ).toEqual([
      { index: 0, fields: { duration: "1", price: "850000", active: "on" } },
      { index: 1, fields: { duration: "12", price: "7800000" } },
    ]);
  });
});
