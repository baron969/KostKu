import type { LeaseStatus, PropertyStatus } from "@/generated/prisma/enums";

export const BOARDING_LABEL: Record<string, string> = {
  MALE: "Kost putra",
  FEMALE: "Kost putri",
  MIXED: "Kost campur",
};

export const LEASE_STATUS: Record<
  LeaseStatus,
  { label: string; tone: "neutral" | "success" | "warning" }
> = {
  ACTIVE: { label: "Aktif", tone: "success" },
  COMPLETED: { label: "Selesai", tone: "neutral" },
  TERMINATED: { label: "Diakhiri", tone: "warning" },
};

export const PROPERTY_STATUS: Record<
  PropertyStatus,
  { label: string; tone: "neutral" | "success" | "warning" }
> = {
  DRAFT: { label: "Draft", tone: "neutral" },
  PUBLISHED: { label: "Dipublikasikan", tone: "success" },
  ARCHIVED: { label: "Nonaktif", tone: "warning" },
};

const jakarta = "Asia/Jakarta";

export function formatDate(date: Date) {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: jakarta,
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatDateTime(date: Date) {
  const formatter = new Intl.DateTimeFormat("id-ID", {
    timeZone: jakarta,
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  return formatter.format(date).replace(".", ":");
}

export function formatNumber(value: number) {
  return value.toLocaleString("id-ID");
}

/** Safe percentage for an occupancy bar. */
export function percentage(part: number, total: number) {
  if (total <= 0) return 0;
  return Math.round((part / total) * 100);
}
