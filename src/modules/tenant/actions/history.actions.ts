"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { ROLES } from "@/lib/permissions";
import { requireRole } from "@/server/policies/auth-guard";

const historyIdSchema = z.string().uuid();

/** Deletes one of the signed-in tenant's own search history rows. */
export async function deleteSearchHistoryAction(id: string): Promise<void> {
  const user = await requireRole(ROLES.TENANT);
  const parsed = historyIdSchema.safeParse(id);
  if (!parsed.success) return;

  await prisma.searchHistory.deleteMany({
    where: { id: parsed.data, tenantId: user.id },
  });
  revalidatePath("/tenant/search-history");
  revalidatePath("/tenant/activity");
  revalidatePath("/tenant/dashboard");
}

/** Clears the signed-in tenant's entire search history. */
export async function clearSearchHistoryAction(): Promise<void> {
  const user = await requireRole(ROLES.TENANT);

  await prisma.searchHistory.deleteMany({ where: { tenantId: user.id } });
  revalidatePath("/tenant/search-history");
  revalidatePath("/tenant/activity");
  revalidatePath("/tenant/dashboard");
}
