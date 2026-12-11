import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  propertyFindUnique: vi.fn(),
  bookingFindUnique: vi.fn(),
  paymentFindUnique: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    property: { findUnique: db.propertyFindUnique },
    booking: { findUnique: db.bookingFindUnique },
    payment: { findUnique: db.paymentFindUnique },
  },
}));

import {
  assertBookingAccess,
  assertPaymentVerifier,
  assertPropertyOwnership,
  ForbiddenError,
  NotFoundError,
} from "@/server/policies/ownership";

const OWNER_ID = "owner-1";
const OTHER_ID = "owner-2";
const TENANT_ID = "tenant-1";

describe("assertPropertyOwnership", () => {
  beforeEach(() => {
    db.propertyFindUnique.mockReset();
  });

  it("returns the property for its owner", async () => {
    const property = { id: "prop-1", ownerId: OWNER_ID, status: "PUBLISHED" };
    db.propertyFindUnique.mockResolvedValue(property);

    await expect(assertPropertyOwnership("prop-1", OWNER_ID)).resolves.toEqual(
      property,
    );
  });

  it("rejects another owner with FORBIDDEN", async () => {
    db.propertyFindUnique.mockResolvedValue({
      id: "prop-1",
      ownerId: OWNER_ID,
      status: "PUBLISHED",
    });

    await expect(
      assertPropertyOwnership("prop-1", OTHER_ID),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it("reports a missing property as not found", async () => {
    db.propertyFindUnique.mockResolvedValue(null);

    await expect(
      assertPropertyOwnership("missing", OWNER_ID),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});

describe("assertBookingAccess", () => {
  beforeEach(() => {
    db.bookingFindUnique.mockReset();
  });

  const booking = {
    id: "booking-1",
    tenantId: TENANT_ID,
    status: "PENDING",
    property: { ownerId: OWNER_ID },
  };

  it("allows the tenant", async () => {
    db.bookingFindUnique.mockResolvedValue(booking);
    await expect(assertBookingAccess("booking-1", TENANT_ID)).resolves.toEqual(
      booking,
    );
  });

  it("allows the property owner", async () => {
    db.bookingFindUnique.mockResolvedValue(booking);
    await expect(assertBookingAccess("booking-1", OWNER_ID)).resolves.toEqual(
      booking,
    );
  });

  it("rejects an unrelated user", async () => {
    db.bookingFindUnique.mockResolvedValue(booking);
    await expect(
      assertBookingAccess("booking-1", "stranger"),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });
});

describe("assertPaymentVerifier", () => {
  beforeEach(() => {
    db.paymentFindUnique.mockReset();
  });

  it("allows the owner of the booking property", async () => {
    const payment = {
      id: "payment-1",
      payerId: TENANT_ID,
      status: "PENDING_REVIEW",
      booking: { property: { ownerId: OWNER_ID } },
      invoice: null,
    };
    db.paymentFindUnique.mockResolvedValue(payment);

    await expect(assertPaymentVerifier("payment-1", OWNER_ID)).resolves.toEqual(
      payment,
    );
  });

  it("allows the owner reached through an invoice", async () => {
    const payment = {
      id: "payment-2",
      payerId: TENANT_ID,
      status: "PENDING_REVIEW",
      booking: null,
      invoice: {
        lease: {
          roomUnit: {
            room: { property: { ownerId: OWNER_ID } },
          },
        },
      },
    };
    db.paymentFindUnique.mockResolvedValue(payment);

    await expect(assertPaymentVerifier("payment-2", OWNER_ID)).resolves.toEqual(
      payment,
    );
  });

  it("never lets the payer verify their own payment", async () => {
    db.paymentFindUnique.mockResolvedValue({
      id: "payment-1",
      payerId: TENANT_ID,
      status: "PENDING_REVIEW",
      booking: { property: { ownerId: OWNER_ID } },
      invoice: null,
    });

    await expect(
      assertPaymentVerifier("payment-1", TENANT_ID),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it("rejects an owner of an unrelated property", async () => {
    db.paymentFindUnique.mockResolvedValue({
      id: "payment-1",
      payerId: TENANT_ID,
      status: "PENDING_REVIEW",
      booking: { property: { ownerId: OWNER_ID } },
      invoice: null,
    });

    await expect(
      assertPaymentVerifier("payment-1", OTHER_ID),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });
});
