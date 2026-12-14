"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { ROLES } from "@/lib/permissions";
import { requireRole } from "@/server/policies/auth-guard";
import {
  ForbiddenError,
  NotFoundError,
  assertPropertyOwnership,
  assertRoomOwnership,
} from "@/server/policies/ownership";
import {
  facilityIdsSchema,
  parseIndexedFormRows,
  rentalOptionRowSchema,
  roomCoreSchema,
  roomUnitStatusSchema,
  type RentalOptionRowInput,
} from "@/modules/owner/schemas/owner.schema";
import { planUnitSync } from "@/modules/owner/lib/unit-sync";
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

function ownershipMessage(error: unknown) {
  if (error instanceof ForbiddenError) {
    return "Anda tidak memiliki akses ke kamar ini.";
  }
  if (error instanceof NotFoundError) {
    return "Kamar tidak ditemukan.";
  }
  return null;
}

function revalidateRoomPaths(propertyId: string, slug?: string) {
  revalidatePath("/owner/rooms");
  revalidatePath("/owner/properties");
  revalidatePath("/owner/dashboard");
  revalidatePath(`/owner/properties/${propertyId}/edit`);
  if (slug) revalidatePath(`/kost/${slug}`);
}

async function assertFacilitiesExist(ids: string[]) {
  if (ids.length === 0) return true;
  const found = await prisma.facility.findMany({
    where: { id: { in: ids }, isActive: true },
    select: { id: true },
  });
  return found.length === new Set(ids).size;
}

function parseRoomForm(formData: FormData) {
  const errors: Record<string, string[]> = {};

  const coreParsed = roomCoreSchema.safeParse({
    propertyId: formData.get("propertyId"),
    name: formData.get("name"),
    description: formData.get("description") ?? "",
    unitCount: Number(formData.get("unitCount")),
  });
  if (!coreParsed.success) Object.assign(errors, fieldErrorsFrom(coreParsed.error));

  const facilityIdsRaw = formData
    .getAll("facilities")
    .filter((value): value is string => typeof value === "string");
  const uniqueFacilityIds = [...new Set(facilityIdsRaw)];
  const facilitiesParsed = facilityIdsSchema.safeParse(uniqueFacilityIds);
  if (!facilitiesParsed.success) {
    errors.facilities = facilitiesParsed.error.issues.map((i) => i.message);
  }

  const optionRows: RentalOptionRowInput[] = [];
  const seenDurations = new Set<number>();
  const rawRows = parseIndexedFormRows(formData, {
    duration: "rentalDuration",
    price: "rentalPrice",
    dp: "rentalDp",
    active: "rentalActive",
  });
  for (const { index, fields } of rawRows) {
    const parsed = rentalOptionRowSchema.safeParse({
      durationMonths: fields.duration === undefined ? Number.NaN : Number(fields.duration),
      price: fields.price === undefined ? Number.NaN : Number(fields.price),
      dpAmount:
        fields.dp === undefined || fields.dp.trim() === ""
          ? 0
          : Number(fields.dp),
      isActive: fields.active === "on",
    });
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        (errors.rentalOptions ??= []).push(
          `Opsi sewa ke-${index + 1}: ${issue.message}`,
        );
      }
      continue;
    }
    if (seenDurations.has(parsed.data.durationMonths)) {
      (errors.rentalOptions ??= []).push(
        `Opsi sewa ke-${index + 1}: durasi ${parsed.data.durationMonths} bulan sudah dipakai opsi lain.`,
      );
      continue;
    }
    seenDurations.add(parsed.data.durationMonths);
    optionRows.push(parsed.data);
  }

  if (!coreParsed.success || !facilitiesParsed.success || errors.rentalOptions) {
    return { errors } as const;
  }
  return {
    data: {
      core: coreParsed.data,
      facilityIds: facilitiesParsed.data,
      rentalOptions: optionRows,
    },
    errors: null,
  } as const;
}

async function roomBlockerCount(roomId: string) {
  const [bookings, leases] = await Promise.all([
    prisma.booking.count({ where: { roomUnit: { roomId } } }),
    prisma.lease.count({ where: { roomUnit: { roomId } } }),
  ]);
  return bookings + leases;
}

export async function createRoomAction(
  _previous: OwnerActionResult | null,
  formData: FormData,
): Promise<OwnerActionResult> {
  const user = await requireRole(ROLES.OWNER);
  const parsed = parseRoomForm(formData);

  if (parsed.errors) {
    return { ok: false, message: "Periksa kembali data kamar.", fieldErrors: parsed.errors };
  }

  const { core, facilityIds, rentalOptions } = parsed.data;

  try {
    await assertPropertyOwnership(core.propertyId, user.id);
  } catch (error) {
    const message = ownershipMessage(error);
    if (message) return { ok: false, message };
    throw error;
  }

  if (!(await assertFacilitiesExist(facilityIds))) {
    return {
      ok: false,
      message: "Periksa kembali data kamar.",
      fieldErrors: { facilities: ["Ada fasilitas yang dipilih tidak tersedia"] },
    };
  }

  const unitPlan = planUnitSync([], core.unitCount);
  if ("error" in unitPlan) return { ok: false, message: unitPlan.error };

  const room = await prisma.room.create({
    data: {
      propertyId: core.propertyId,
      name: core.name,
      description: core.description,
      facilities: { create: facilityIds.map((facilityId) => ({ facilityId })) },
      rentalOptions: { create: rentalOptions },
      units: {
        create: unitPlan.createCodes.map((unitCode) => ({ unitCode })),
      },
    },
    select: { id: true, property: { select: { slug: true } } },
  });

  revalidateRoomPaths(core.propertyId, room.property.slug);
  redirect(`/owner/rooms?propertyId=${core.propertyId}&created=1`);
}

export async function updateRoomAction(
  _previous: OwnerActionResult | null,
  formData: FormData,
): Promise<OwnerActionResult> {
  const user = await requireRole(ROLES.OWNER);
  const roomId = String(formData.get("roomId") ?? "");

  if (!roomId) return { ok: false, message: "Kamar tidak dikenal." };

  let room;
  try {
    room = await assertRoomOwnership(roomId, user.id);
  } catch (error) {
    const message = ownershipMessage(error);
    if (message) return { ok: false, message };
    throw error;
  }

  const parsed = parseRoomForm(formData);
  if (parsed.errors) {
    return { ok: false, message: "Periksa kembali data kamar.", fieldErrors: parsed.errors };
  }

  const { core, facilityIds, rentalOptions } = parsed.data;

  if (core.propertyId !== room.propertyId) {
    return {
      ok: false,
      message: "Kamar tidak dapat dipindah ke properti lain.",
      fieldErrors: { propertyId: ["Kamar terikat pada properti ini"] },
    };
  }

  if (!(await assertFacilitiesExist(facilityIds))) {
    return {
      ok: false,
      message: "Periksa kembali data kamar.",
      fieldErrors: { facilities: ["Ada fasilitas yang dipilih tidak tersedia"] },
    };
  }

  if ((await roomBlockerCount(room.id)) > 0) {
    return {
      ok: false,
      message:
        "Kamar ini sudah memiliki riwayat booking atau sewa sehingga harga dan jumlah unit tidak dapat diubah lewat formulir ini.",
    };
  }

  const existingUnits = await prisma.roomUnit.findMany({
    where: { roomId: room.id },
    select: {
      id: true,
      unitCode: true,
      _count: { select: { bookings: true, leases: true } },
    },
  });
  const unitPlan = planUnitSync(
    existingUnits.map((unit) => ({
      id: unit.id,
      unitCode: unit.unitCode,
      blockers: unit._count.bookings + unit._count.leases,
    })),
    core.unitCount,
  );
  if ("error" in unitPlan) return { ok: false, message: unitPlan.error };

  await prisma.$transaction(async (tx) => {
    await tx.room.update({
      where: { id: room.id },
      data: { name: core.name, description: core.description },
    });
    // Options are replaced wholesale; the blocker guard above ensures no
    // booking snapshot references the rows being replaced.
    await tx.rentalOption.deleteMany({ where: { roomId: room.id } });
    if (rentalOptions.length > 0) {
      await tx.rentalOption.createMany({
        data: rentalOptions.map((option) => ({ ...option, roomId: room.id })),
      });
    }
    await tx.roomFacility.deleteMany({ where: { roomId: room.id } });
    if (facilityIds.length > 0) {
      await tx.roomFacility.createMany({
        data: facilityIds.map((facilityId) => ({ facilityId, roomId: room.id })),
      });
    }
    if (unitPlan.deleteIds.length > 0) {
      await tx.roomUnit.deleteMany({
        where: { id: { in: unitPlan.deleteIds } },
      });
    }
    if (unitPlan.createCodes.length > 0) {
      await tx.roomUnit.createMany({
        data: unitPlan.createCodes.map((unitCode) => ({
          unitCode,
          roomId: room.id,
        })),
      });
    }
  });

  revalidateRoomPaths(room.propertyId, room.property.slug);
  return { ok: true, message: "Perubahan kamar tersimpan." };
}

export async function deleteRoomAction(
  roomId: string,
): Promise<OwnerActionResult> {
  const user = await requireRole(ROLES.OWNER);
  const idParsed = roomCoreSchema.shape.propertyId.safeParse(roomId);

  if (!idParsed.success) {
    return { ok: false, message: "Permintaan tidak valid." };
  }

  let room;
  try {
    room = await assertRoomOwnership(roomId, user.id);
  } catch (error) {
    const message = ownershipMessage(error);
    if (message) return { ok: false, message };
    throw error;
  }

  if ((await roomBlockerCount(room.id)) > 0) {
    return {
      ok: false,
      message:
        "Kamar ini sudah memiliki riwayat booking atau sewa sehingga tidak dapat dihapus.",
    };
  }

  await prisma.$transaction([
    prisma.rentalOption.deleteMany({ where: { roomId: room.id } }),
    prisma.roomFacility.deleteMany({ where: { roomId: room.id } }),
    prisma.roomUnit.deleteMany({ where: { roomId: room.id } }),
    prisma.roomImage.deleteMany({ where: { roomId: room.id } }),
    prisma.room.delete({ where: { id: room.id } }),
  ]);

  revalidateRoomPaths(room.propertyId, room.property.slug);
  return { ok: true, message: "Kamar berhasil dihapus." };
}

export async function setRoomUnitStatusAction(
  unitId: string,
  status: string,
): Promise<OwnerActionResult> {
  const user = await requireRole(ROLES.OWNER);
  const statusParsed = roomUnitStatusSchema.safeParse(status);

  if (!statusParsed.success) {
    return { ok: false, message: "Status unit tidak dikenal." };
  }

  const unit = await prisma.roomUnit.findFirst({
    where: { id: unitId, room: { property: { ownerId: user.id } } },
    select: {
      id: true,
      room: {
        select: {
          propertyId: true,
          property: { select: { slug: true } },
        },
      },
    },
  });

  if (!unit) {
    return { ok: false, message: "Unit tidak ditemukan atau bukan milik Anda." };
  }

  await prisma.roomUnit.update({
    where: { id: unit.id },
    data: { status: statusParsed.data },
  });

  revalidateRoomPaths(unit.room.propertyId, unit.room.property.slug);
  return { ok: true, message: "Status unit diperbarui." };
}
