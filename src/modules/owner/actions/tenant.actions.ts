"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { ROLES } from "@/lib/permissions";
import { requireRole } from "@/server/policies/auth-guard";
import {
  intervalsOverlap,
  isValidInterval,
  BLOCKING_BOOKING_STATUSES,
} from "@/modules/booking/lib/date-overlap";
import {
  leaseStatusSchema,
  tenantLeaseSchema,
} from "@/modules/owner/schemas/owner.schema";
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

function toDate(value: string) {
  return new Date(`${value}T00:00:00.000Z`);
}

function revalidateTenantPaths(leaseId: string, slug?: string) {
  revalidatePath("/owner/tenants");
  revalidatePath(`/owner/tenants/${leaseId}`);
  revalidatePath("/owner/dashboard");
  revalidatePath("/owner/properties");
  if (slug) revalidatePath(`/kost/${slug}`);
  revalidatePath("/search");
}

/**
 * A unit can host only one occupancy at a time: an ACTIVE lease or a
 * blocking booking overlapping the candidate interval rejects the write —
 * the same half-open interval rule the booking flow will use (§16).
 */
async function findOccupancyConflict(
  roomUnitId: string,
  startDate: Date,
  endDate: Date,
  excludeLeaseId?: string,
) {
  const candidate = { startDate, endDate };
  const [leases, bookings] = await Promise.all([
    prisma.lease.findMany({
      where: {
        roomUnitId,
        status: "ACTIVE",
        ...(excludeLeaseId ? { id: { not: excludeLeaseId } } : {}),
      },
      select: { startDate: true, endDate: true },
    }),
    prisma.booking.findMany({
      where: {
        roomUnitId,
        status: { in: [...BLOCKING_BOOKING_STATUSES] },
      },
      select: { startDate: true, endDate: true },
    }),
  ]);

  return (
    leases.some((lease) => intervalsOverlap(candidate, lease)) ||
    bookings.some((booking) => intervalsOverlap(candidate, booking))
  );
}

async function assertOwnedUnit(roomUnitId: string, ownerId: string) {
  return prisma.roomUnit.findFirst({
    where: { id: roomUnitId, room: { property: { ownerId } } },
    select: {
      id: true,
      status: true,
      room: {
        select: {
          propertyId: true,
          property: { select: { slug: true } },
        },
      },
    },
  });
}

async function assertOwnedLease(leaseId: string, ownerId: string) {
  return prisma.lease.findFirst({
    where: { id: leaseId, roomUnit: { room: { property: { ownerId } } } },
    select: {
      id: true,
      tenantId: true,
      roomUnitId: true,
      startDate: true,
      endDate: true,
      status: true,
      roomUnit: {
        select: { room: { select: { property: { select: { slug: true } } } } },
      },
    },
  });
}

export async function createLeaseAction(
  _previous: OwnerActionResult | null,
  formData: FormData,
): Promise<OwnerActionResult> {
  const user = await requireRole(ROLES.OWNER);

  const parsed = tenantLeaseSchema.safeParse({
    tenantId: formData.get("tenantId"),
    roomUnitId: formData.get("roomUnitId"),
    startDate: formData.get("startDate"),
    endDate: formData.get("endDate"),
  });
  if (!parsed.success) {
    return {
      ok: false,
      message: "Periksa kembali data penghuni.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }

  const { tenantId, roomUnitId } = parsed.data;
  const startDate = toDate(parsed.data.startDate);
  const endDate = toDate(parsed.data.endDate);

  if (!isValidInterval({ startDate, endDate })) {
    return {
      ok: false,
      message: "Periksa kembali data penghuni.",
      fieldErrors: {
        endDate: ["Tanggal akhir sewa harus setelah tanggal mulai."],
      },
    };
  }

  const tenant = await prisma.user.findUnique({
    where: { id: tenantId },
    select: { id: true, role: true },
  });
  if (!tenant || tenant.role !== "TENANT") {
    return {
      ok: false,
      message: "Periksa kembali data penghuni.",
      fieldErrors: {
        tenantId: ["Penghuni harus akun pencari kost yang terdaftar."],
      },
    };
  }

  const unit = await assertOwnedUnit(roomUnitId, user.id);
  if (!unit) {
    return {
      ok: false,
      message: "Periksa kembali data penghuni.",
      fieldErrors: { roomUnitId: ["Unit kamar ini bukan milik Anda."] },
    };
  }
  if (unit.status !== "ACTIVE") {
    return {
      ok: false,
      message: "Periksa kembali data penghuni.",
      fieldErrors: {
        roomUnitId: ["Unit ini sedang tidak aktif sehingga tidak dapat ditempati."],
      },
    };
  }

  if (await findOccupancyConflict(roomUnitId, startDate, endDate)) {
    return {
      ok: false,
      message: "Periksa kembali data penghuni.",
      fieldErrors: {
        roomUnitId: [
          "Unit sudah terisi pada periode tersebut. Pilih unit atau tanggal lain.",
        ],
      },
    };
  }

  const lease = await prisma.lease.create({
    data: { tenantId, roomUnitId, startDate, endDate, status: "ACTIVE" },
    select: { id: true },
  });

  revalidateTenantPaths(lease.id, unit.room.property.slug);
  redirect(`/owner/tenants/${lease.id}?created=1`);
}

export async function updateLeaseAction(
  _previous: OwnerActionResult | null,
  formData: FormData,
): Promise<OwnerActionResult> {
  const user = await requireRole(ROLES.OWNER);
  const leaseId = String(formData.get("leaseId") ?? "");

  if (!leaseId) return { ok: false, message: "Data penghuni tidak dikenal." };

  const existing = await assertOwnedLease(leaseId, user.id);
  if (!existing) {
    return { ok: false, message: "Data penghuni tidak ditemukan atau bukan milik Anda." };
  }

  // The occupant account is the lease's identity; editing moves the unit
  // and/or the period, never reassigns the person.
  const parsed = tenantLeaseSchema.safeParse({
    tenantId: existing.tenantId,
    roomUnitId: formData.get("roomUnitId"),
    startDate: formData.get("startDate"),
    endDate: formData.get("endDate"),
  });
  if (!parsed.success) {
    return {
      ok: false,
      message: "Periksa kembali data penghuni.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }

  const startDate = toDate(parsed.data.startDate);
  const endDate = toDate(parsed.data.endDate);

  if (!isValidInterval({ startDate, endDate })) {
    return {
      ok: false,
      message: "Periksa kembali data penghuni.",
      fieldErrors: {
        endDate: ["Tanggal akhir sewa harus setelah tanggal mulai."],
      },
    };
  }

  const unit = await assertOwnedUnit(parsed.data.roomUnitId, user.id);
  if (!unit) {
    return {
      ok: false,
      message: "Periksa kembali data penghuni.",
      fieldErrors: { roomUnitId: ["Unit kamar ini bukan milik Anda."] },
    };
  }
  if (unit.status !== "ACTIVE") {
    return {
      ok: false,
      message: "Periksa kembali data penghuni.",
      fieldErrors: {
        roomUnitId: ["Unit ini sedang tidak aktif sehingga tidak dapat ditempati."],
      },
    };
  }

  if (
    existing.status === "ACTIVE" &&
    (await findOccupancyConflict(
      parsed.data.roomUnitId,
      startDate,
      endDate,
      existing.id,
    ))
  ) {
    return {
      ok: false,
      message: "Periksa kembali data penghuni.",
      fieldErrors: {
        roomUnitId: [
          "Unit sudah terisi pada periode tersebut. Pilih unit atau tanggal lain.",
        ],
      },
    };
  }

  await prisma.lease.update({
    where: { id: existing.id },
    data: { roomUnitId: parsed.data.roomUnitId, startDate, endDate },
  });

  revalidateTenantPaths(existing.id, existing.roomUnit.room.property.slug);
  return { ok: true, message: "Data penghuni berhasil diperbarui." };
}

export async function setLeaseStatusAction(
  leaseId: string,
  status: string,
): Promise<OwnerActionResult> {
  const user = await requireRole(ROLES.OWNER);
  const statusParsed = leaseStatusSchema.safeParse(status);

  if (!statusParsed.success) {
    return { ok: false, message: "Status sewa tidak dikenal." };
  }

  const lease = await assertOwnedLease(leaseId, user.id);
  if (!lease) {
    return { ok: false, message: "Data penghuni tidak ditemukan atau bukan milik Anda." };
  }

  if (statusParsed.data === "ACTIVE" && lease.status !== "ACTIVE") {
    if (
      await findOccupancyConflict(
        lease.roomUnitId,
        lease.startDate,
        lease.endDate,
        lease.id,
      )
    ) {
      return {
        ok: false,
        message:
          "Unit sudah terisi pada periode sewa ini sehingga status aktif tidak dapat dikembalikan.",
      };
    }
  }

  await prisma.lease.update({
    where: { id: lease.id },
    data: { status: statusParsed.data },
  });

  revalidateTenantPaths(lease.id, lease.roomUnit.room.property.slug);
  return {
    ok: true,
    message:
      statusParsed.data === "ACTIVE"
        ? "Penghuni ditandai aktif kembali."
        : statusParsed.data === "COMPLETED"
          ? "Sewa ditandai selesai."
          : "Sewa ditandai diakhiri.",
  };
}

export async function deleteLeaseAction(
  leaseId: string,
): Promise<OwnerActionResult> {
  const user = await requireRole(ROLES.OWNER);
  const lease = await assertOwnedLease(leaseId, user.id);

  if (!lease) {
    return { ok: false, message: "Data penghuni tidak ditemukan atau bukan milik Anda." };
  }

  const invoiceCount = await prisma.invoice.count({
    where: { leaseId: lease.id },
  });
  if (invoiceCount > 0) {
    return {
      ok: false,
      message:
        "Data penghuni ini sudah memiliki tagihan sehingga tidak dapat dihapus. Akhiri sewa sebagai gantinya agar riwayat tetap utuh.",
    };
  }

  await prisma.lease.delete({ where: { id: lease.id } });

  revalidateTenantPaths(lease.id, lease.roomUnit.room.property.slug);
  return { ok: true, message: "Data penghuni berhasil dihapus." };
}
