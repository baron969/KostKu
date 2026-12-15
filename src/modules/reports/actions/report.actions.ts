"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { ROLES } from "@/lib/permissions";
import { actionRateLimitKey } from "@/lib/action-rate-limit";
import { consumeRateLimit } from "@/lib/rate-limit";
import { requireRole } from "@/server/policies/auth-guard";
import { createNotification } from "@/modules/notifications/service";
import { NOTIFICATION_TYPES } from "@/modules/notifications/types";
import {
  createReportSchema,
  reportDecisionSchema,
} from "@/modules/reports/schemas/report.schema";
import { getReportCategoryLabel } from "@/modules/reports/lib/report-options";
import {
  MAX_REPORT_ATTACHMENTS,
  ReportAttachmentError,
  removeReportAttachmentFile,
  saveReportAttachment,
} from "@/modules/reports/lib/report-attachment-storage";
import { getClientIp, recordAuditLog } from "@/modules/admin/lib/audit";
import type { OwnerActionResult } from "@/modules/owner/actions/property.actions";

export type ReportActionResult = OwnerActionResult;

function fieldErrorsFrom(error: {
  issues: ReadonlyArray<{ path: PropertyKey[]; message: string }>;
}) {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "_form");
    (fieldErrors[key] ??= []).push(issue.message);
  }
  return fieldErrors;
}

export async function createReportAction(
  _previous: ReportActionResult | null,
  formData: FormData,
): Promise<ReportActionResult> {
  const user = await requireRole(ROLES.TENANT);

  const limit = consumeRateLimit(
    await actionRateLimitKey("report-create"),
    5,
    60 * 60 * 1000,
  );
  if (!limit.allowed) {
    return {
      ok: false,
      message: `Terlalu banyak laporan yang dikirim. Coba lagi dalam ${limit.retryAfterSeconds} detik.`,
    };
  }

  const parsed = createReportSchema.safeParse({
    propertyId: formData.get("propertyId"),
    category: formData.get("category"),
    title: formData.get("title"),
    description: formData.get("description"),
  });
  if (!parsed.success) {
    return {
      ok: false,
      message: "Periksa kembali laporan Anda.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }

  const { propertyId, category, description } = parsed.data;
  const title =
    parsed.data.title && parsed.data.title.trim() !== ""
      ? parsed.data.title.trim()
      : getReportCategoryLabel(category);

  const property = await prisma.property.findFirst({
    where: { id: propertyId, status: "PUBLISHED" },
    select: { id: true, slug: true },
  });
  if (!property) {
    return { ok: false, message: "Kost tidak ditemukan atau tidak lagi ditayangkan." };
  }

  // One open report per reporter + property + category: re-reporting the
  // same issue while it is pending is treated as a duplicate (§9.1).
  const duplicate = await prisma.report.findFirst({
    where: {
      reporterId: user.id,
      propertyId: property.id,
      category,
      status: { in: ["OPEN", "IN_PROGRESS"] },
    },
    select: { id: true },
  });
  if (duplicate) {
    return {
      ok: false,
      message: "Periksa kembali laporan Anda.",
      fieldErrors: {
        category: [
          "Anda sudah memiliki laporan aktif untuk kategori ini pada kost ini. Tunggu hasil tinjauannya di Pengaduan.",
        ],
      },
    };
  }

  const files = formData
    .getAll("attachments")
    .filter((value): value is File => value instanceof File && value.size > 0);
  if (files.length > MAX_REPORT_ATTACHMENTS) {
    return {
      ok: false,
      message: "Periksa kembali laporan Anda.",
      fieldErrors: {
        attachments: [
          `Lampiran bukti maksimal ${MAX_REPORT_ATTACHMENTS} berkas.`,
        ],
      },
    };
  }

  const savedUrls: string[] = [];
  try {
    for (const file of files) {
      savedUrls.push(await saveReportAttachment(file));
    }
  } catch (error) {
    await Promise.all(savedUrls.map((url) => removeReportAttachmentFile(url)));
    if (error instanceof ReportAttachmentError) {
      return {
        ok: false,
        message: "Periksa kembali laporan Anda.",
        fieldErrors: { attachments: [error.message] },
      };
    }
    throw error;
  }

  const report = await prisma.report.create({
    data: {
      reporterId: user.id,
      propertyId: property.id,
      category,
      title,
      description,
      attachments: {
        create: savedUrls.map((fileUrl) => ({ fileUrl })),
      },
    },
    select: { id: true },
  });

  // Notify every admin; an inbox failure must not lose the report itself.
  try {
    const admins = await prisma.user.findMany({
      where: { role: "ADMIN", status: "ACTIVE" },
      select: { id: true },
    });
    const named = await prisma.property.findUnique({
      where: { id: property.id },
      select: { name: true },
    });
    for (const admin of admins) {
      await createNotification({
        userId: admin.id,
        title: "Laporan baru masuk",
        message: `${title} — ${named?.name ?? "Kost"} (${getReportCategoryLabel(category)}).`,
        type: NOTIFICATION_TYPES.REPORT_CREATED,
        referenceType: "Report",
        referenceId: report.id,
      });
    }
  } catch (error) {
    console.error("[report] Failed to notify admins", error);
  }

  revalidatePath("/tenant/reports");
  revalidatePath(`/kost/${property.slug}`);

  return {
    ok: true,
    message:
      "Laporan terkirim. Tim kami akan meninjaunya dan hasilnya kami kabari lewat notifikasi.",
  };
}

const DECISION_TITLES = {
  IN_PROGRESS: "Laporan Anda sedang ditinjau",
  RESOLVED: "Laporan Anda selesai ditangani",
  CLOSED: "Laporan Anda ditolak",
} as const;

export async function setReportStatusAction(
  reportId: string,
  status: string,
  note: string,
): Promise<ReportActionResult> {
  const user = await requireRole(ROLES.ADMIN);

  const parsed = reportDecisionSchema.safeParse({ status, note });
  if (!parsed.success) {
    return {
      ok: false,
      message: "Periksa kembali keputusan Anda.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }

  const report = await prisma.report.findUnique({
    where: { id: reportId },
    select: {
      id: true,
      reporterId: true,
      property: { select: { name: true } },
    },
  });
  if (!report) {
    return { ok: false, message: "Laporan tidak ditemukan." };
  }

  const ipAddress = await getClientIp();
  await prisma.$transaction(async (tx) => {
    await tx.report.update({
      where: { id: report.id },
      data: { status: parsed.data.status, assignedTo: user.id },
    });
    await tx.reportMessage.create({
      data: {
        reportId: report.id,
        senderId: user.id,
        message: parsed.data.note,
      },
    });
    await recordAuditLog(tx, {
      actorId: user.id,
      action: "report.status_changed",
      entityType: "Report",
      entityId: report.id,
      metadata: { toStatus: parsed.data.status, note: parsed.data.note },
      ipAddress,
    });
  });

  try {
    await createNotification({
      userId: report.reporterId,
      title: DECISION_TITLES[parsed.data.status],
      message: `Laporan untuk ${report.property.name}: ${parsed.data.note}`,
      type: NOTIFICATION_TYPES.REPORT_STATUS_CHANGED,
      referenceType: "Report",
      referenceId: report.id,
    });
  } catch (error) {
    console.error("[report] Failed to notify reporter", error);
  }

  revalidatePath("/admin/reports");
  revalidatePath(`/admin/reports/${report.id}`);
  revalidatePath("/tenant/reports");
  revalidatePath("/admin/notifications");

  return { ok: true, message: "Keputusan laporan tersimpan." };
}
