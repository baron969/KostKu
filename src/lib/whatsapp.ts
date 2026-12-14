/**
 * WhatsApp click-to-chat link builder for owner contact numbers.
 *
 * Owner phone numbers are stored as typed by the owner (usually local
 * Indonesian format). Normalisation strips punctuation, turns a leading 0
 * into the 62 country code, and rejects anything that cannot be an
 * Indonesian mobile number so the UI never renders a dead or wrong link.
 */
export function toWhatsAppLink(
  phone: string | null | undefined,
  message: string,
): string | null {
  if (!phone) return null;

  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) {
    digits = `62${digits.slice(1)}`;
  } else if (!digits.startsWith("62")) {
    digits = `62${digits}`;
  }

  if (!/^62\d{8,13}$/.test(digits)) return null;

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/** Pre-filled message a visitor sends when tapping an owner's contact button. */
export function buildWhatsAppMessage(propertyName: string, districtName: string) {
  return `Halo, saya tertarik dengan ${propertyName} di ${districtName}. Apakah masih ada kamar yang tersedia?`;
}
