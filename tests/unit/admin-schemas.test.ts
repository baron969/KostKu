import { describe, expect, it } from "vitest";

import {
  propertyModerationSchema,
  userStatusChangeSchema,
} from "@/modules/admin/schemas/admin.schema";

describe("userStatusChangeSchema", () => {
  it("requires a reason for both suspend and reactivate", () => {
    expect(
      userStatusChangeSchema.safeParse({ status: "SUSPENDED", reason: "  " })
        .success,
    ).toBe(false);
    expect(
      userStatusChangeSchema.safeParse({
        status: "SUSPENDED",
        reason: "Pelanggaran berulang yang terbukti.",
      }).success,
    ).toBe(true);
    expect(
      userStatusChangeSchema.safeParse({
        status: "ACTIVE",
        reason: "Sudah menyelesaikan klarifikasi.",
      }).success,
    ).toBe(true);
  });

  it("rejects unknown target statuses", () => {
    expect(
      userStatusChangeSchema.safeParse({ status: "INACTIVE", reason: "x" })
        .success,
    ).toBe(false);
  });
});

describe("propertyModerationSchema", () => {
  it("requires a reason to archive", () => {
    expect(
      propertyModerationSchema.safeParse({ status: "ARCHIVED", reason: "" })
        .success,
    ).toBe(false);
    expect(
      propertyModerationSchema.safeParse({
        status: "ARCHIVED",
        reason: "Foto terbukti bukan properti ini.",
      }).success,
    ).toBe(true);
  });

  it("allows restoring without a reason", () => {
    expect(
      propertyModerationSchema.safeParse({ status: "PUBLISHED" }).success,
    ).toBe(true);
  });

  it("rejects returning to DRAFT through moderation", () => {
    expect(
      propertyModerationSchema.safeParse({ status: "DRAFT", reason: "x" })
        .success,
    ).toBe(false);
  });
});
