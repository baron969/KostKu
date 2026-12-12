"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { ROLES } from "@/lib/permissions";
import { requireRole } from "@/server/policies/auth-guard";

export type ToggleFavoriteResult =
  | { ok: true; favorite: boolean }
  | { ok: false; message: string };

const propertyIdSchema = z.string().uuid();

/**
 * Adds or removes a favourite for the signed-in tenant. The unique
 * (tenantId, propertyId) constraint is the duplicate guard; a raced create
 * is treated as already favourited.
 */
export async function toggleFavoriteAction(
  propertyId: string,
): Promise<ToggleFavoriteResult> {
  const user = await requireRole(ROLES.TENANT);

  const parsed = propertyIdSchema.safeParse(propertyId);
  if (!parsed.success) {
    return { ok: false, message: "Kost tidak valid." };
  }

  const existing = await prisma.favorite.findUnique({
    where: {
      tenantId_propertyId: { tenantId: user.id, propertyId: parsed.data },
    },
    select: { id: true },
  });

  if (existing) {
    await prisma.favorite.delete({ where: { id: existing.id } });
    revalidatePath("/tenant/favorites");
    revalidatePath("/tenant/dashboard");
    revalidatePath("/search");
    return { ok: true, favorite: false };
  }

  const property = await prisma.property.findFirst({
    where: { id: parsed.data, status: "PUBLISHED" },
    select: { slug: true },
  });
  if (!property) {
    return { ok: false, message: "Kost tidak ditemukan." };
  }

  try {
    await prisma.favorite.create({
      data: { tenantId: user.id, propertyId: parsed.data },
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: unknown }).code === "P2002"
    ) {
      return { ok: true, favorite: true };
    }
    throw error;
  }

  revalidatePath("/tenant/favorites");
  revalidatePath("/tenant/dashboard");
  revalidatePath("/search");
  revalidatePath(`/kost/${property.slug}`);
  return { ok: true, favorite: true };
}
