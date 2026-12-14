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
} from "@/server/policies/ownership";
import {
  createPropertySchema,
  facilityIdsSchema,
  formDataToObject,
  parseIndexedFormRows,
  propertyCoreSchema,
  propertyIntentSchema,
  propertyRuleRowSchema,
  propertyStatusSchema,
  updatePropertySchema,
  type PropertyRuleRowInput,
  type PropertyStatusValue,
} from "@/modules/owner/schemas/owner.schema";
import { getPropertyDeleteBlockers } from "@/modules/owner/queries";
import { createNotifications } from "@/modules/notifications/service";
import { NOTIFICATION_TYPES } from "@/modules/notifications/types";

export type OwnerActionResult =
  | { ok: true; message: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string[]> };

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
    return "Anda tidak memiliki akses ke properti ini.";
  }
  if (error instanceof NotFoundError) {
    return "Properti tidak ditemukan.";
  }
  return null;
}

function slugify(value: string) {
  return (
    value
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 160) || "kost"
  );
}

async function uniqueSlug(base: string) {
  let candidate = base;
  let suffix = 2;

  while (
    await prisma.property.findUnique({
      where: { slug: candidate },
      select: { id: true },
    })
  ) {
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }

  return candidate;
}

/**
 * Facilities + rules submitted alongside the core property fields (§5.4).
 * Blank rule rows from the editor template are ignored; every other row is
 * validated fully.
 */
function parsePropertyExtras(formData: FormData) {
  const errors: Record<string, string[]> = {};

  const facilityIds = [
    ...new Set(
      formData
        .getAll("facilities")
        .filter((value): value is string => typeof value === "string"),
    ),
  ];
  const facilitiesParsed = facilityIdsSchema.safeParse(facilityIds);
  if (!facilitiesParsed.success) {
    errors.facilities = facilitiesParsed.error.issues.map((i) => i.message);
  }

  const rules: PropertyRuleRowInput[] = [];
  const rawRules = parseIndexedFormRows(formData, {
    title: "ruleTitle",
    description: "ruleDescription",
    active: "ruleActive",
  });
  for (const { index, fields } of rawRules) {
    const isBlank =
      (fields.title === undefined || fields.title.trim() === "") &&
      (fields.description === undefined || fields.description.trim() === "");
    if (isBlank) continue;
    const parsed = propertyRuleRowSchema.safeParse({
      title: fields.title ?? "",
      description: fields.description ?? "",
      isActive: fields.active === "on",
    });
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        (errors.rules ??= []).push(`Peraturan ke-${index + 1}: ${issue.message}`);
      }
      continue;
    }
    rules.push(parsed.data);
  }

  if (Object.keys(errors).length > 0) return { errors } as const;
  return {
    facilityIds: facilitiesParsed.success ? facilitiesParsed.data : [],
    rules,
    errors: null,
  } as const;
}

async function assertFacilitiesExist(ids: string[]) {
  if (ids.length === 0) return true;
  const found = await prisma.facility.findMany({
    where: { id: { in: ids }, isActive: true },
    select: { id: true },
  });
  return found.length === new Set(ids).size;
}

async function assertDistrict(districtId: string) {
  return prisma.district.findFirst({
    where: { id: districtId, isActive: true },
    select: { id: true },
  });
}

export async function createPropertyAction(
  _previous: OwnerActionResult | null,
  formData: FormData,
): Promise<OwnerActionResult> {
  const user = await requireRole(ROLES.OWNER);

  const parsed = createPropertySchema.safeParse(formDataToObject(formData));

  if (!parsed.success) {
    return {
      ok: false,
      message: "Periksa kembali data properti.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }

  const intentParsed = propertyIntentSchema.safeParse(
    formData.get("intent") ?? "draft",
  );

  if (!intentParsed.success) {
    return { ok: false, message: "Tindakan penyimpanan tidak dikenal." };
  }

  const extras = parsePropertyExtras(formData);
  if (extras.errors) {
    return {
      ok: false,
      message: "Periksa kembali data properti.",
      fieldErrors: extras.errors,
    };
  }

  const district = await assertDistrict(parsed.data.districtId);

  if (!district) {
    return {
      ok: false,
      message: "Kecamatan yang dipilih tidak tersedia.",
      fieldErrors: { districtId: ["Pilih kecamatan yang tersedia"] },
    };
  }

  if (!(await assertFacilitiesExist(extras.facilityIds))) {
    return {
      ok: false,
      message: "Periksa kembali data properti.",
      fieldErrors: { facilities: ["Ada fasilitas yang dipilih tidak tersedia"] },
    };
  }

  const slug = await uniqueSlug(slugify(parsed.data.name));

  const property = await prisma.property.create({
    data: {
      ownerId: user.id,
      districtId: district.id,
      name: parsed.data.name,
      slug,
      description: parsed.data.description,
      address: parsed.data.address,
      boardingType: parsed.data.boardingType,
      status: intentParsed.data === "publish" ? "PUBLISHED" : "DRAFT",
      facilities: {
        create: extras.facilityIds.map((facilityId) => ({ facilityId })),
      },
      rules: { create: extras.rules },
    },
    select: { id: true },
  });

  revalidatePath("/owner/dashboard");
  revalidatePath("/owner/properties");

  redirect(
    `/owner/properties/${property.id}/edit?${
      intentParsed.data === "publish" ? "published=1" : "created=1"
    }`,
  );
}

export async function updatePropertyAction(
  _previous: OwnerActionResult | null,
  formData: FormData,
): Promise<OwnerActionResult> {
  const user = await requireRole(ROLES.OWNER);

  const parsed = updatePropertySchema.safeParse(formDataToObject(formData));

  if (!parsed.success) {
    return {
      ok: false,
      message: "Periksa kembali data properti.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }

  try {
    await assertPropertyOwnership(parsed.data.id, user.id);
  } catch (error) {
    const message = ownershipMessage(error);
    if (message) return { ok: false, message };
    throw error;
  }

  const extras = parsePropertyExtras(formData);
  if (extras.errors) {
    return {
      ok: false,
      message: "Periksa kembali data properti.",
      fieldErrors: extras.errors,
    };
  }

  const district = await assertDistrict(parsed.data.districtId);

  if (!district) {
    return {
      ok: false,
      message: "Kecamatan yang dipilih tidak tersedia.",
      fieldErrors: { districtId: ["Pilih kecamatan yang tersedia"] },
    };
  }

  if (!(await assertFacilitiesExist(extras.facilityIds))) {
    return {
      ok: false,
      message: "Periksa kembali data properti.",
      fieldErrors: { facilities: ["Ada fasilitas yang dipilih tidak tersedia"] },
    };
  }

  await prisma.$transaction(async (tx) => {
    await tx.property.update({
      where: { id: parsed.data.id },
      data: {
        name: parsed.data.name,
        description: parsed.data.description,
        address: parsed.data.address,
        districtId: district.id,
        boardingType: parsed.data.boardingType,
      },
    });
    await tx.propertyFacility.deleteMany({
      where: { propertyId: parsed.data.id },
    });
    if (extras.facilityIds.length > 0) {
      await tx.propertyFacility.createMany({
        data: extras.facilityIds.map((facilityId) => ({
          facilityId,
          propertyId: parsed.data.id,
        })),
      });
    }
    // Rules carry no downstream references, so the submitted set replaces
    // the stored set wholesale (rows removed in the editor disappear).
    await tx.propertyRule.deleteMany({
      where: { propertyId: parsed.data.id },
    });
    if (extras.rules.length > 0) {
      await tx.propertyRule.createMany({
        data: extras.rules.map((rule) => ({
          ...rule,
          propertyId: parsed.data.id,
        })),
      });
    }
  });

  revalidatePath("/owner/dashboard");
  revalidatePath("/owner/properties");
  revalidatePath(`/owner/properties/${parsed.data.id}/edit`);

  return { ok: true, message: "Perubahan properti tersimpan." };
}

export async function setPropertyStatusAction(
  propertyId: string,
  status: PropertyStatusValue,
): Promise<OwnerActionResult> {
  const user = await requireRole(ROLES.OWNER);

  const idParsed = updatePropertySchema.shape.id.safeParse(propertyId);
  const statusParsed = propertyStatusSchema.safeParse(status);

  if (!idParsed.success || !statusParsed.success) {
    return { ok: false, message: "Permintaan tidak valid." };
  }

  let property;

  try {
    property = await assertPropertyOwnership(idParsed.data, user.id);
  } catch (error) {
    const message = ownershipMessage(error);
    if (message) return { ok: false, message };
    throw error;
  }

  if (statusParsed.data === "PUBLISHED") {
    const existing = await prisma.property.findUnique({
      where: { id: property.id },
      select: {
        name: true,
        description: true,
        address: true,
        districtId: true,
        boardingType: true,
      },
    });

    const complete = existing
      ? propertyCoreSchema.safeParse(existing).success
      : false;

    if (!complete) {
      return {
        ok: false,
        message:
          "Lengkapi nama, deskripsi, alamat, kecamatan, dan tipe kost sebelum mempublikasikan.",
      };
    }
  }

  await prisma.property.update({
    where: { id: property.id },
    data: { status: statusParsed.data },
  });

  // Tenants who favourited this listing hear about a real status change.
  // A notification failure must not undo the owner's action, so it is
  // logged here instead of thrown.
  if (property.status !== statusParsed.data) {
    try {
      const named = await prisma.property.findUnique({
        where: { id: property.id },
        select: { name: true },
      });
      const favouritingTenants = await prisma.favorite.findMany({
        where: { propertyId: property.id },
        select: { tenantId: true },
      });

      if (named) {
        const copy =
          statusParsed.data === "PUBLISHED"
            ? {
                title: `${named.name} kembali ditayangkan`,
                message: `Kost ${named.name} yang Anda favoritkan kini kembali muncul di katalog.`,
              }
            : statusParsed.data === "ARCHIVED"
              ? {
                  title: `${named.name} dinonaktifkan`,
                  message: `Kost ${named.name} yang Anda favoritkan tidak lagi ditayangkan di katalog.`,
                }
              : {
                  title: `${named.name} menjadi draft`,
                  message: `Kost ${named.name} yang Anda favoritkan sedang tidak ditayangkan.`,
                };

        await createNotifications(
          favouritingTenants.map((favorite) => favorite.tenantId),
          {
            ...copy,
            type: NOTIFICATION_TYPES.PROPERTY_STATUS_CHANGED,
            referenceType: "Property",
            referenceId: property.id,
          },
        );
      }
    } catch (error) {
      console.error("[property] Failed to notify favouriting tenants", error);
    }
  }

  revalidatePath("/owner/dashboard");
  revalidatePath("/owner/properties");
  revalidatePath(`/owner/properties/${property.id}/edit`);

  return {
    ok: true,
    message:
      statusParsed.data === "PUBLISHED"
        ? "Properti berhasil dipublikasikan."
        : statusParsed.data === "DRAFT"
          ? "Properti disimpan sebagai draft."
          : "Properti dinonaktifkan dari katalog.",
  };
}

export async function deletePropertyAction(
  propertyId: string,
): Promise<OwnerActionResult> {
  const user = await requireRole(ROLES.OWNER);

  const idParsed = updatePropertySchema.shape.id.safeParse(propertyId);

  if (!idParsed.success) {
    return { ok: false, message: "Permintaan tidak valid." };
  }

  try {
    await assertPropertyOwnership(idParsed.data, user.id);
  } catch (error) {
    const message = ownershipMessage(error);
    if (message) return { ok: false, message };
    throw error;
  }

  const blockers = await getPropertyDeleteBlockers(user.id, idParsed.data);

  if (
    blockers.bookings > 0 ||
    blockers.leases > 0 ||
    blockers.reviews > 0 ||
    blockers.reports > 0
  ) {
    return {
      ok: false,
      message:
        "Properti ini sudah memiliki riwayat booking, sewa, ulasan, atau laporan. Nonaktifkan properti agar riwayat tetap utuh.",
    };
  }

  const rooms = await prisma.room.findMany({
    where: { propertyId: idParsed.data },
    select: { id: true },
  });
  const roomIds = rooms.map((room) => room.id);

  await prisma.$transaction([
    prisma.rentalOption.deleteMany({
      where: { roomId: { in: roomIds } },
    }),
    prisma.roomUnit.deleteMany({
      where: { roomId: { in: roomIds } },
    }),
    prisma.roomImage.deleteMany({
      where: { roomId: { in: roomIds } },
    }),
    prisma.room.deleteMany({ where: { propertyId: idParsed.data } }),
    prisma.property.delete({ where: { id: idParsed.data } }),
  ]);

  revalidatePath("/owner/dashboard");
  revalidatePath("/owner/properties");

  return { ok: true, message: "Properti berhasil dihapus." };
}
