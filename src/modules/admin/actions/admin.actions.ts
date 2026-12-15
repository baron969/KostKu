"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { ROLES } from "@/lib/permissions";
import { requireRole } from "@/server/policies/auth-guard";
import { createNotification } from "@/modules/notifications/service";
import { NOTIFICATION_TYPES } from "@/modules/notifications/types";
import { getClientIp, recordAuditLog } from "@/modules/admin/lib/audit";
import {
  propertyModerationSchema,
  userStatusChangeSchema,
} from "@/modules/admin/schemas/admin.schema";
import type { OwnerActionResult } from "@/modules/owner/actions/property.actions";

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

/**
 * Suspends or reactivates a non-admin account (§8.2). The reason is stored
 * in the audit log and sent to the affected user; admins cannot change
 * their own or other admins' status from here (least privilege, §8.4).
 */
export async function setUserStatusAction(
  targetUserId: string,
  status: string,
  reason: string,
): Promise<OwnerActionResult> {
  const admin = await requireRole(ROLES.ADMIN);

  const parsed = userStatusChangeSchema.safeParse({ status, reason });
  if (!parsed.success) {
    return {
      ok: false,
      message: "Periksa kembali perubahan status akun.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }

  if (targetUserId === admin.id) {
    return {
      ok: false,
      message: "Anda tidak dapat mengubah status akun Anda sendiri dari sini.",
    };
  }

  const target = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: { id: true, name: true, role: true, status: true },
  });
  if (!target) {
    return { ok: false, message: "Pengguna tidak ditemukan." };
  }
  if (target.role === "ADMIN") {
    return {
      ok: false,
      message:
        "Status akun admin lain tidak dapat diubah dari halaman ini.",
    };
  }
  if (target.status === parsed.data.status) {
    const label =
      parsed.data.status === "SUSPENDED" ? "sudah dinonaktifkan" : "sudah aktif";
    return { ok: true, message: `Akun ${target.name} ${label}.` };
  }

  const ipAddress = await getClientIp();
  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: target.id },
      data: { status: parsed.data.status },
    });
    await recordAuditLog(tx, {
      actorId: admin.id,
      action:
        parsed.data.status === "SUSPENDED" ? "user.suspended" : "user.reactivated",
      entityType: "User",
      entityId: target.id,
      metadata: { reason: parsed.data.reason, previousStatus: target.status },
      ipAddress,
    });
  });

  try {
    await createNotification({
      userId: target.id,
      title:
        parsed.data.status === "SUSPENDED"
          ? "Akun Anda dinonaktifkan"
          : "Akun Anda diaktifkan kembali",
      message:
        parsed.data.status === "SUSPENDED"
          ? `Akun Anda dinonaktifkan oleh tim peninjau. Alasan: ${parsed.data.reason} Hubungi dukungan bila ini keliru.`
          : `Akun Anda kini aktif kembali. Catatan peninjau: ${parsed.data.reason}`,
      type: NOTIFICATION_TYPES.ACCOUNT_STATUS_CHANGED,
      referenceType: "User",
      referenceId: target.id,
    });
  } catch (error) {
    console.error("[admin] Failed to notify user of status change", error);
  }

  revalidatePath("/admin/users");
  revalidatePath(`/admin/users/${target.id}`);
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/monitoring");

  return {
    ok: true,
    message:
      parsed.data.status === "SUSPENDED"
        ? `Akun ${target.name} dinonaktifkan.`
        : `Akun ${target.name} diaktifkan kembali.`,
  };
}

/**
 * Archives a violating listing or restores an archived one (§8.3). Only the
 * publication status changes — the owner's content (info, price, photos,
 * rooms) is never modified by moderation.
 */
export async function setPropertyModerationAction(
  propertyId: string,
  status: string,
  reason: string,
): Promise<OwnerActionResult> {
  const admin = await requireRole(ROLES.ADMIN);

  const parsed = propertyModerationSchema.safeParse({ status, reason });
  if (!parsed.success) {
    return {
      ok: false,
      message: "Periksa kembali tindakan moderasi.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }

  const property = await prisma.property.findUnique({
    where: { id: propertyId },
    select: {
      id: true,
      name: true,
      slug: true,
      status: true,
      ownerId: true,
    },
  });
  if (!property) {
    return { ok: false, message: "Properti tidak ditemukan." };
  }

  const archiving = parsed.data.status === "ARCHIVED";
  if (archiving && property.status === "ARCHIVED") {
    return { ok: true, message: "Properti ini sudah diarsipkan." };
  }
  if (!archiving && property.status !== "ARCHIVED") {
    return {
      ok: false,
      message:
        "Hanya properti yang diarsipkan peninjau yang dapat dikembalikan dari sini. Status draft/publikasi dikelola pemilik.",
    };
  }

  const ipAddress = await getClientIp();
  await prisma.$transaction(async (tx) => {
    await tx.property.update({
      where: { id: property.id },
      data: { status: parsed.data.status },
    });
    await recordAuditLog(tx, {
      actorId: admin.id,
      action: archiving ? "property.archived" : "property.restored",
      entityType: "Property",
      entityId: property.id,
      metadata: {
        reason: parsed.data.reason ?? null,
        previousStatus: property.status,
      },
      ipAddress,
    });
  });

  try {
    await createNotification({
      userId: property.ownerId,
      title: archiving
        ? "Properti Anda diarsipkan peninjau"
        : "Properti Anda kembali ditayangkan",
      message: archiving
        ? `Properti "${property.name}" diarsipkan oleh tim peninjau dan tidak lagi tampil di katalog. Alasan: ${parsed.data.reason} Data properti Anda tidak diubah dan properti dapat diajukan kembali setelah diperbaiki.`
        : `Properti "${property.name}" kini kembali tampil di katalog.${parsed.data.reason ? ` Catatan peninjau: ${parsed.data.reason}` : ""}`,
      type: NOTIFICATION_TYPES.PROPERTY_MODERATED,
      referenceType: "Property",
      referenceId: property.id,
    });
  } catch (error) {
    console.error("[admin] Failed to notify owner of moderation", error);
  }

  revalidatePath("/admin/monitoring");
  revalidatePath(`/admin/monitoring/${property.id}`);
  revalidatePath("/admin/dashboard");
  revalidatePath(`/kost/${property.slug}`);
  revalidatePath("/search");

  return {
    ok: true,
    message: archiving
      ? `Properti "${property.name}" berhasil diarsipkan.`
      : `Properti "${property.name}" berhasil dikembalikan ke katalog.`,
  };
}
