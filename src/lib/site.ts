/**
 * Public site constants.
 *
 * One place for the name, description, and contact address that appear in
 * metadata, the header, the footer, and the information pages. Update
 * `contactEmail` before production; it is intentionally a real-looking
 * address so `mailto:` links can be tested end to end.
 */
export const SITE = {
  name: "KostKU",
  description:
    "Katalog kost untuk Kota Padang. Lihat lokasi, harga kamar, fasilitas, dan aturan kost dalam satu tempat.",
  shortDescription:
    "Cari kost di Kota Padang berdasarkan kecamatan, lalu periksa harga, fasilitas, dan aturannya.",
  contactEmail: "halo@kostku.id",
  city: "Kota Padang",
  region: "Sumatera Barat",
  country: "Indonesia",
} as const;
