import { prisma } from "@/lib/prisma";
import { isNotificationEnabled } from "./preferences";
import type { NotificationType } from "./types";

export type CreateNotificationInput = {
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  referenceType?: string;
  referenceId?: string;
};

/**
 * Creates one in-app notification unless the recipient disabled this type.
 * Throws on database errors; callers that must not fail their main action
 * (auth hooks, contact recording) catch and log at their boundary.
 */
export async function createNotification(input: CreateNotificationInput) {
  const preferences = await prisma.notificationPreference.findMany({
    where: { userId: input.userId },
    select: { notificationType: true, isEnabled: true },
  });

  if (!isNotificationEnabled(preferences, input.type)) {
    return null;
  }

  return prisma.notification.create({
    data: {
      userId: input.userId,
      title: input.title,
      message: input.message,
      type: input.type,
      referenceType: input.referenceType ?? null,
      referenceId: input.referenceId ?? null,
    },
  });
}

/** Notifies each distinct user once; recipients are de-duplicated here. */
export async function createNotifications(
  userIds: readonly string[],
  input: Omit<CreateNotificationInput, "userId">,
) {
  const distinctUserIds = [...new Set(userIds)];
  const created = [];

  for (const userId of distinctUserIds) {
    created.push(await createNotification({ ...input, userId }));
  }

  return created;
}
