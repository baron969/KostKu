/**
 * Unit availability derived from recorded units, leases, and bookings.
 *
 * A unit counts as available when it is ACTIVE and no active lease or
 * blocking booking covers today (the queries select only those overlapping
 * rows). Properties whose owners never recorded units report zero active
 * units, which callers render as "not recorded" rather than "full".
 */
export type UnitAvailabilityInput = {
  status: string;
  leases: { id: string }[];
  bookings: { id: string }[];
};

export type UnitAvailabilitySummary = {
  totalActiveUnits: number;
  availableUnits: number;
};

export function summarizeUnitAvailability(
  units: readonly UnitAvailabilityInput[],
): UnitAvailabilitySummary {
  let totalActiveUnits = 0;
  let availableUnits = 0;

  for (const unit of units) {
    if (unit.status !== "ACTIVE") continue;
    totalActiveUnits += 1;
    if (unit.leases.length === 0 && unit.bookings.length === 0) {
      availableUnits += 1;
    }
  }

  return { totalActiveUnits, availableUnits };
}
