import { describe, expect, it } from "vitest";

import {
  getAvailabilityState,
  summarizeUnitAvailability,
} from "@/lib/availability";

const free = { status: "ACTIVE", leases: [], bookings: [] };
const leased = { status: "ACTIVE", leases: [{ id: "l1" }], bookings: [] };
const booked = { status: "ACTIVE", leases: [], bookings: [{ id: "b1" }] };
const maintenance = { status: "MAINTENANCE", leases: [], bookings: [] };
const inactive = { status: "INACTIVE", leases: [], bookings: [] };

describe("summarizeUnitAvailability", () => {
  it("counts active units without leases or blocking bookings as available", () => {
    expect(summarizeUnitAvailability([free, free])).toEqual({
      totalActiveUnits: 2,
      availableUnits: 2,
    });
  });

  it("excludes leased and booked units from availability but not the total", () => {
    expect(summarizeUnitAvailability([free, leased, booked])).toEqual({
      totalActiveUnits: 3,
      availableUnits: 1,
    });
  });

  it("ignores maintenance and inactive units entirely", () => {
    expect(summarizeUnitAvailability([maintenance, inactive, free])).toEqual({
      totalActiveUnits: 1,
      availableUnits: 1,
    });
  });

  it("reports zero active units when none are recorded", () => {
    expect(summarizeUnitAvailability([])).toEqual({
      totalActiveUnits: 0,
      availableUnits: 0,
    });
    expect(summarizeUnitAvailability([maintenance])).toEqual({
      totalActiveUnits: 0,
      availableUnits: 0,
    });
  });
});

describe("getAvailabilityState", () => {
  it("labels a summary with a free unit as available", () => {
    expect(
      getAvailabilityState({ totalActiveUnits: 3, availableUnits: 1 }),
    ).toBe("available");
  });

  it("labels recorded-but-occupied units as full", () => {
    expect(
      getAvailabilityState(summarizeUnitAvailability([leased, booked])),
    ).toBe("full");
  });

  it("labels properties without recorded active units as unknown, not full", () => {
    expect(getAvailabilityState(summarizeUnitAvailability([]))).toBe(
      "unknown",
    );
    expect(
      getAvailabilityState(summarizeUnitAvailability([maintenance])),
    ).toBe("unknown");
  });
});
