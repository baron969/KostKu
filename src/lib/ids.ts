/**
 * Human-readable identifiers.
 *
 * IMPORTANT — `cacheComponents` forbids synchronous IO (`new Date()`,
 * `crypto.randomUUID()`, `Math.random()`) inside render. These helpers must
 * therefore only be called from Server Actions, route handlers, or the
 * service layer — never from a page/layout render path.
 */

/** Cryptographically random, human-friendly uppercase segment. */
function randomSegment(length: number): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no I/O/0/1
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);

  let out = "";
  for (const byte of bytes) {
    out += alphabet[byte % alphabet.length];
  }
  return out;
}

/**
 * Booking code — e.g. `BK-2601-A7K9QX`
 * Format: BK-YYMM-RANDOM6
 */
export function generateBookingCode(now: Date = new Date()): string {
  const yy = String(now.getUTCFullYear()).slice(-2);
  const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
  return `BK-${yy}${mm}-${randomSegment(6)}`;
}

/**
 * Invoice number — e.g. `INV-2601-8F3M2P`
 * Format: INV-YYMM-RANDOM6
 */
export function generateInvoiceNumber(now: Date = new Date()): string {
  const yy = String(now.getUTCFullYear()).slice(-2);
  const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
  return `INV-${yy}${mm}-${randomSegment(6)}`;
}
