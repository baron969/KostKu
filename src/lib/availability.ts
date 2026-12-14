/**
 * Unit availability derived from recorded units, leases, and bookings.
 *
 * A unit counts as available when it is ACTIVE and no active lease or
 * blocking booking covers today (the queries select only those overlapping
 * rows). Properties whose owners never recorded units report zero active
 * units, which callers render as "not recorded" rather than "full".
 */
/** Start of the UTC day containing `date` — the "today" for availability windows. */
export function startOfUtcDay(date: Date = new Date()) {
  const value = new Date(date);
  value.setUTCHours(0, 0, 0, 0);
  return value;
}

export type UnitAvailabilityInput = {
  status: string;
  leases: { id: string }[];
  bookings: { id: string }[];
};

export type UnitAvailabilitySummary = {
  totalActiveUnits: number;
  availableUnits: number;
};

export type AvailabilityState = "available" | "full" | "unknown";

/**
 * Public label for a summary: available when at least one ACTIVE unit is
 * free, full when units are recorded but none are free, and unknown when no
 * ACTIVE unit is recorded at all (never labelled "full", which would claim
 * the kost is occupied when owner data simply does not exist yet).
 */
export function getAvailabilityState(
  summary: UnitAvailabilitySummary,
): AvailabilityState {
  if (summary.availableUnits > 0) return "available";
  if (summary.totalActiveUnits > 0) return "full";
  return "unknown";
}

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
