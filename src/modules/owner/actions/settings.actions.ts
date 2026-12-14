"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { ROLES } from "@/lib/permissions";
import { requireRole } from "@/server/policies/auth-guard";
import { isSettableNotificationType } from "@/modules/notifications/preferences";
import type { OwnerActionResult } from "@/modules/owner/actions/property.actions";

export async function setNotificationPreferenceAction(
  type: string,
  enabled: boolean,
): Promise<OwnerActionResult> {
  const user = await requireRole(ROLES.OWNER);

  if (!isSettableNotificationType(type)) {
    return {
      ok: false,
      message:
        "Jenis notifikasi ini tidak dapat diubah dari pengaturan demi keamanan akun.",
    };
  }

  await prisma.notificationPreference.upsert({
    where: {
      userId_notificationType: { userId: user.id, notificationType: type },
    },
    create: { userId: user.id, notificationType: type, isEnabled: enabled },
    update: { isEnabled: enabled },
  });

  revalidatePath("/owner/settings");
  return {
    ok: true,
    message: enabled
      ? "Notifikasi jenis ini diaktifkan."
      : "Notifikasi jenis ini dimatikan.",
  };
}

export async function setShowWhatsAppContactAction(
  enabled: boolean,
): Promise<OwnerActionResult> {
  const user = await requireRole(ROLES.OWNER);

  await prisma.user.update({
    where: { id: user.id },
    data: { showWhatsAppContact: enabled },
  });

  revalidatePath("/owner", "layout");
  revalidatePath("/owner/settings");
  revalidatePath("/owner/profile");

  return {
    ok: true,
    message: enabled
      ? "Tombol WhatsApp akan ditampilkan pada halaman kost Anda."
      : "Tombol WhatsApp disembunyikan dari halaman kost Anda.",
  };
}
