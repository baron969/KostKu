import { describe, expect, it } from "vitest";

import { buildWhatsAppMessage, toWhatsAppLink } from "@/lib/whatsapp";

describe("toWhatsAppLink", () => {
  it("converts a local 0-prefixed number to a wa.me link", () => {
    expect(toWhatsAppLink("0812-0000-0000", "Halo") ).toBe(
      "https://wa.me/6281200000000?text=Halo",
    );
  });

  it("keeps a 62-prefixed number and encodes the message", () => {
    expect(toWhatsAppLink("+62 812 3456 7890", "Halo kost?") ).toBe(
      "https://wa.me/6281234567890?text=Halo%20kost%3F",
    );
  });

  it("assumes Indonesia when no country code is present", () => {
    expect(toWhatsAppLink("81234567890", "Halo") ).toBe(
      "https://wa.me/6281234567890?text=Halo",
    );
  });

  it("builds the pre-filled enquiry message from the listing", () => {
    expect(buildWhatsAppMessage("Kost Putri Cendana", "Padang Utara")).toBe(
      "Halo, saya tertarik dengan Kost Putri Cendana di Padang Utara. Apakah masih ada kamar yang tersedia?",
    );
  });

  it("returns null for missing or implausible numbers", () => {
    expect(toWhatsAppLink(null, "Halo")).toBeNull();
    expect(toWhatsAppLink(undefined, "Halo")).toBeNull();
    expect(toWhatsAppLink("", "Halo")).toBeNull();
    expect(toWhatsAppLink("0812", "Halo")).toBeNull();
    expect(toWhatsAppLink("abc", "Halo")).toBeNull();
  });
});
