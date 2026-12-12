/**
 * Human-readable one-line summary of a recorded catalogue search, shared by
 * the search history page and the activity feed.
 */
export type SearchSummaryInput = {
  query?: string | null;
  districtSlug?: string | null;
  districtName?: string | null;
  minPrice?: number | null;
  maxPrice?: number | null;
  boardingType?: string | null;
  facilityNames?: readonly string[];
  availableOnly?: boolean;
  sort?: string | null;
};

const TYPE_LABEL: Record<string, string> = {
  MALE: "Kost putra",
  FEMALE: "Kost putri",
  MIXED: "Kost campur",
};

const SORT_LABEL: Record<string, string> = {
  "price-asc": "harga termurah",
  "price-desc": "harga termahal",
};

function rupiah(value: number) {
  return `Rp${value.toLocaleString("id-ID")}`;
}

export function summarizeSearch(input: SearchSummaryInput): string {
  const parts: string[] = [];

  if (input.query) parts.push(`“${input.query}”`);
  if (input.districtName) parts.push(input.districtName);
  else if (input.districtSlug)
    parts.push(input.districtSlug.replaceAll("-", " "));
  if (input.boardingType && TYPE_LABEL[input.boardingType]) {
    parts.push(TYPE_LABEL[input.boardingType]);
  }
  if (input.minPrice != null && input.maxPrice != null) {
    parts.push(`${rupiah(input.minPrice)} sampai ${rupiah(input.maxPrice)}`);
  } else if (input.minPrice != null) {
    parts.push(`dari ${rupiah(input.minPrice)}`);
  } else if (input.maxPrice != null) {
    parts.push(`sampai ${rupiah(input.maxPrice)}`);
  }
  if (input.facilityNames && input.facilityNames.length > 0) {
    parts.push(input.facilityNames.join(", "));
  }
  if (input.availableOnly) parts.push("hanya yang tersedia");
  if (input.sort && SORT_LABEL[input.sort]) parts.push(SORT_LABEL[input.sort]);

  return parts.length > 0 ? parts.join(" · ") : "Semua kost";
}
