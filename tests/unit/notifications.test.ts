import { describe, expect, it } from "vitest";

import {
  isNotificationEnabled,
  isSettableNotificationType,
} from "@/modules/notifications/preferences";
import { NOTIFICATION_TYPES } from "@/modules/notifications/types";

describe("isSettableNotificationType", () => {
  it("allows user-facing types but never the security type", () => {
    expect(
      isSettableNotificationType(NOTIFICATION_TYPES.OWNER_CONTACTED),
    ).toBe(true);
    expect(
      isSettableNotificationType(NOTIFICATION_TYPES.PROPERTY_STATUS_CHANGED),
    ).toBe(true);
    expect(
      isSettableNotificationType(NOTIFICATION_TYPES.ACCOUNT_PASSWORD_CHANGED),
    ).toBe(false);
  });

  it("rejects unknown types", () => {
    expect(isSettableNotificationType("booking_created")).toBe(false);
    expect(isSettableNotificationType("")).toBe(false);
  });
});

describe("isNotificationEnabled", () => {
  it("defaults to enabled when the user has no preference row", () => {
    expect(
      isNotificationEnabled([], NOTIFICATION_TYPES.PROPERTY_STATUS_CHANGED),
    ).toBe(true);
  });

  it("honours an explicit opt-out for that type only", () => {
    const preferences = [
      {
        notificationType: NOTIFICATION_TYPES.PROPERTY_STATUS_CHANGED,
        isEnabled: false,
      },
    ];

    expect(
      isNotificationEnabled(preferences, NOTIFICATION_TYPES.PROPERTY_STATUS_CHANGED),
    ).toBe(false);
    expect(
      isNotificationEnabled(preferences, NOTIFICATION_TYPES.OWNER_CONTACTED),
    ).toBe(true);
  });

  it("honours an explicit opt-in", () => {
    const preferences = [
      {
        notificationType: NOTIFICATION_TYPES.ACCOUNT_PASSWORD_CHANGED,
        isEnabled: true,
      },
    ];

    expect(
      isNotificationEnabled(preferences, NOTIFICATION_TYPES.ACCOUNT_PASSWORD_CHANGED),
    ).toBe(true);
  });
});
