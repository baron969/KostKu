"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { requireAnyRole } from "@/server/policies/auth-guard";

export type NotificationActionResult =
  | { ok: true }
  | { ok: false; message: string };

const notificationIdSchema = z.string().uuid();
const NOTIFICATION_PATHS = [
  "/tenant/notifications",
  "/owner/notifications",
  "/admin/notifications",
] as const;

function revalidateNotificationPages() {
  for (const path of NOTIFICATION_PATHS) {
    revalidatePath(path);
  }
}

/**
 * Every mutation is scoped to the signed-in user's own rows in a single
 * update/delete, so another user's notification id never matches (IDOR).
 */
export async function markNotificationReadAction(
  notificationId: string,
): Promise<NotificationActionResult> {
  const user = await requireAnyRole();

  const parsed = notificationIdSchema.safeParse(notificationId);
  if (!parsed.success) {
    return { ok: false, message: "Notifikasi tidak valid." };
  }

  const result = await prisma.notification.updateMany({
    where: { id: parsed.data, userId: user.id },
    data: { isRead: true },
  });

  if (result.count === 0) {
    return { ok: false, message: "Notifikasi tidak ditemukan." };
  }

  revalidateNotificationPages();
  return { ok: true };
}

export async function markAllNotificationsReadAction(): Promise<NotificationActionResult> {
  const user = await requireAnyRole();

  await prisma.notification.updateMany({
    where: { userId: user.id, isRead: false },
    data: { isRead: true },
  });

  revalidateNotificationPages();
  return { ok: true };
}

export async function deleteNotificationAction(
  notificationId: string,
): Promise<NotificationActionResult> {
  const user = await requireAnyRole();

  const parsed = notificationIdSchema.safeParse(notificationId);
  if (!parsed.success) {
    return { ok: false, message: "Notifikasi tidak valid." };
  }

  const result = await prisma.notification.deleteMany({
    where: { id: parsed.data, userId: user.id },
  });

  if (result.count === 0) {
    return { ok: false, message: "Notifikasi tidak ditemukan." };
  }

  revalidateNotificationPages();
  return { ok: true };
}
