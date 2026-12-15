import type { ReportStatus } from "@/generated/prisma/enums";

/** Fixed category list offered on the public report form (§9.1). */
export const REPORT_CATEGORIES = [
  { value: "informasi_tidak_akurat", label: "Informasi tidak akurat" },
  { value: "foto_tidak_sesuai", label: "Foto tidak sesuai" },
  { value: "harga_berbeda", label: "Harga berbeda" },
  { value: "fasilitas_tidak_sesuai", label: "Fasilitas tidak sesuai" },
  { value: "pemilik_tidak_merespons", label: "Pemilik tidak merespons" },
  { value: "indikasi_penipuan", label: "Indikasi penipuan" },
  { value: "lainnya", label: "Lainnya" },
] as const;

export type ReportCategoryValue =
  (typeof REPORT_CATEGORIES)[number]["value"];

export const REPORT_CATEGORY_VALUES = REPORT_CATEGORIES.map(
  (category) => category.value,
) as [ReportCategoryValue, ...ReportCategoryValue[]];

const CATEGORY_LABELS: Record<string, string> = Object.fromEntries(
  REPORT_CATEGORIES.map((category) => [category.value, category.label]),
);

export function getReportCategoryLabel(category: string) {
  return CATEGORY_LABELS[category] ?? category;
}

/**
 * Display mapping for the stored enum. `CLOSED` is the terminal state for
 * reports the admin rejects or closes without follow-up (§9.2 "Rejected").
 */
export const REPORT_STATUS_META: Record<
  ReportStatus,
  { label: string; tone: "warning" | "info" | "success" | "neutral" }
> = {
  OPEN: { label: "Pending", tone: "warning" },
  IN_PROGRESS: { label: "Sedang ditinjau", tone: "info" },
  RESOLVED: { label: "Selesai", tone: "success" },
  CLOSED: { label: "Ditolak", tone: "neutral" },
};
