import { z } from "zod";

import { REPORT_CATEGORY_VALUES } from "@/modules/reports/lib/report-options";

export const createReportSchema = z.object({
  propertyId: z.string().trim().min(1, "Kost tidak dikenal"),
  category: z.enum(REPORT_CATEGORY_VALUES, {
    message: "Pilih kategori masalah",
  }),
  title: z
    .string()
    .trim()
    .max(191, "Judul laporan maksimal 191 karakter")
    .optional(),
  description: z
    .string()
    .trim()
    .min(10, "Ceritakan masalahnya minimal 10 karakter")
    .max(5000, "Deskripsi laporan maksimal 5000 karakter"),
});

export type CreateReportInput = z.infer<typeof createReportSchema>;

/** Admin decision on a report (§9.2): the next status plus a decision note. */
export const reportDecisionSchema = z.object({
  status: z.enum(["IN_PROGRESS", "RESOLVED", "CLOSED"], {
    message: "Pilih status hasil tinjauan",
  }),
  note: z
    .string()
    .trim()
    .min(1, "Catatan keputusan wajib diisi")
    .max(2000, "Catatan keputusan maksimal 2000 karakter"),
});

export type ReportDecisionInput = z.infer<typeof reportDecisionSchema>;
