"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { ROLES } from "@/lib/permissions";
import { requireRole } from "@/server/policies/auth-guard";
import {
  AvatarError,
  removeAvatar,
  saveAvatar,
} from "@/modules/owner/lib/avatar-storage";
import {
  formDataToObject,
  ownerProfileSchema,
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

export async function updateOwnerProfileAction(
  _previous: OwnerActionResult | null,
  formData: FormData,
): Promise<OwnerActionResult> {
  const user = await requireRole(ROLES.OWNER);

  const parsed = ownerProfileSchema.safeParse(formDataToObject(formData));

  if (!parsed.success) {
    return {
      ok: false,
      message: "Periksa kembali data profil Anda.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }

  const photo = formData.get("photo");
  const existing = await prisma.user.findUnique({
    where: { id: user.id },
    select: { image: true },
  });

  let imageUrl = existing?.image ?? null;

  if (photo instanceof File && photo.size > 0) {
    try {
      imageUrl = await saveAvatar(photo);
    } catch (error) {
      if (error instanceof AvatarError) {
        return {
          ok: false,
          message: error.message,
          fieldErrors: { photo: [error.message] },
        };
      }
      console.error("[owner] Failed to store avatar", error);
      return {
        ok: false,
        message: "Foto gagal disimpan. Coba unggah ulang.",
      };
    }
  }

  const birthDate = parsed.data.birthDate
    ? new Date(`${parsed.data.birthDate}T00:00:00.000Z`)
    : null;

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: {
        name: parsed.data.name,
        phone: parsed.data.phone || null,
        showWhatsAppContact: parsed.data.showWhatsAppContact === "on",
        image: imageUrl,
      },
    }),
    prisma.userProfile.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        address: parsed.data.address || null,
        birthDate,
      },
      update: {
        address: parsed.data.address || null,
        birthDate,
      },
    }),
  ]);

  if (
    photo instanceof File &&
    photo.size > 0 &&
    existing?.image &&
    existing.image !== imageUrl
  ) {
    await removeAvatar(existing.image);
  }

  revalidatePath("/owner", "layout");
  revalidatePath("/owner/profile");

  return { ok: true, message: "Profil berhasil diperbarui." };
}

export async function removeOwnerAvatarAction(): Promise<OwnerActionResult> {
  const user = await requireRole(ROLES.OWNER);

  const existing = await prisma.user.findUnique({
    where: { id: user.id },
    select: { image: true },
  });

  await prisma.user.update({
    where: { id: user.id },
    data: { image: null },
  });

  await removeAvatar(existing?.image);

  revalidatePath("/owner", "layout");
  revalidatePath("/owner/profile");

  return { ok: true, message: "Foto profil dihapus." };
}
