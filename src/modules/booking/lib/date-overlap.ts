/**
 * Rental interval logic.
 *
 * Convention (TDD §8.4): an interval is half-open — [start, end).
 * The start date is included, the end date is not.
 */

export type DateInterval = {
  startDate: Date;
  endDate: Date;
};

/** Statuses that physically block a room unit. PENDING does not block. */
export const BLOCKING_BOOKING_STATUSES = [
  "APPROVED",
  "PAYMENT_REVIEW",
  "CONFIRMED",
] as const;

/**
 * True when two half-open intervals overlap.
 *
 *   existing.start < requested.end AND existing.end > requested.start
 */
export function intervalsOverlap(a: DateInterval, b: DateInterval): boolean {
  return a.startDate < b.endDate && a.endDate > b.startDate;
}

/** Validates that an interval is well formed (end strictly after start). */
export function isValidInterval({ startDate, endDate }: DateInterval): boolean {
  return endDate > startDate;
}

/** Adds whole months, clamping to the last day of the target month. */
export function addMonths(date: Date, months: number): Date {
  const result = new Date(date.getTime());
  const targetDay = result.getUTCDate();

  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + months);

  const daysInTargetMonth = new Date(
    Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0),
  ).getUTCDate();

  result.setUTCDate(Math.min(targetDay, daysInTargetMonth));
  return result;
}

/** Computes the end date for a rental option of N months. */
export function computeEndDate(startDate: Date, durationMonths: number): Date {
  return addMonths(startDate, durationMonths);
}
