import { NOTIFICATION_TYPES, type NotificationType } from "./types";

export type NotificationPreferenceRow = {
  notificationType: string;
  isEnabled: boolean;
};

/**
 * Security notifications stay always-on in settings UI (§5.8): the
 * preference store still honours a stored row, but the settings surface
 * never lets the user switch these off.
 */
export const ALWAYS_ON_NOTIFICATION_TYPES: readonly NotificationType[] = [
  NOTIFICATION_TYPES.ACCOUNT_PASSWORD_CHANGED,
];

/** True when a settings surface may let the user toggle this type. */
export function isSettableNotificationType(
  type: string,
): type is NotificationType {
  return (
    (Object.values(NOTIFICATION_TYPES) as string[]).includes(type) &&
    !ALWAYS_ON_NOTIFICATION_TYPES.includes(type as NotificationType)
  );
}

/** A missing preference row means the user never opted out: enabled. */
export function isNotificationEnabled(
  preferences: readonly NotificationPreferenceRow[],
  type: NotificationType,
): boolean {
  const preference = preferences.find((row) => row.notificationType === type);
  return preference ? preference.isEnabled : true;
}
