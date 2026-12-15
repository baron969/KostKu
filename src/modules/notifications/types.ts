/**
 * Notification type keys stored in `notifications.type`.
 * Producers for booking/payment/invoice/report events join this list when
 * those modules are built (TDD §12.1); until then only actions that already
 * exist in the app produce notifications.
 */
export const NOTIFICATION_TYPES = {
  PROPERTY_STATUS_CHANGED: "property_status_changed",
  OWNER_CONTACTED: "owner_contacted",
  ACCOUNT_PASSWORD_CHANGED: "account_password_changed",
  REPORT_CREATED: "report_created",
  REPORT_STATUS_CHANGED: "report_status_changed",
  PROPERTY_MODERATED: "property_moderated",
  ACCOUNT_STATUS_CHANGED: "account_status_changed",
} as const;

export type NotificationType =
  (typeof NOTIFICATION_TYPES)[keyof typeof NOTIFICATION_TYPES];
