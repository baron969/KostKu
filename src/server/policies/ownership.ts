import { prisma } from "@/lib/prisma";

/**
 * Ownership policies.
 *
 * Rule: a resource is accessible only when the acting user owns it.
 * These helpers are the single source of truth for that check — never
 * duplicate the comparison inline (TDD §6.3).
 */

export class ForbiddenError extends Error {
  readonly code = "FORBIDDEN";
  constructor(message = "You do not have access to this resource.") {
    super(message);
    this.name = "ForbiddenError";
  }
}

export class NotFoundError extends Error {
  readonly code = "RESOURCE_NOT_FOUND";
  constructor(message = "Resource not found.") {
    super(message);
    this.name = "NotFoundError";
  }
}

/**
 * Returns the property if `ownerId` owns it, otherwise throws.
 * Uses a single query so it also guards against IDOR (TDD §14.2).
 */
export async function assertPropertyOwnership(
  propertyId: string,
  ownerId: string,
) {
  const property = await prisma.property.findUnique({
    where: { id: propertyId },
    select: { id: true, ownerId: true, status: true },
  });

  if (!property) {
    throw new NotFoundError("Property not found.");
  }

  if (property.ownerId !== ownerId) {
    // Same error as "not found" would be safer for privacy, but PRD §9.2
    // requires explicit RBAC failures to be auditable — keep FORBIDDEN.
    throw new ForbiddenError("You do not own this property.");
  }

  return property;
}

/** Room is accessible only to the owner of its property (single query, TDD §6.3). */
export async function assertRoomOwnership(roomId: string, ownerId: string) {
  const room = await prisma.room.findUnique({
    where: { id: roomId },
    select: {
      id: true,
      propertyId: true,
      property: { select: { ownerId: true, slug: true } },
    },
  });

  if (!room) {
    throw new NotFoundError("Room not found.");
  }

  if (room.property.ownerId !== ownerId) {
    throw new ForbiddenError("You do not own this room.");
  }

  return room;
}

/** Booking is accessible to its tenant and to the owner of the property. */
export async function assertBookingAccess(
  bookingId: string,
  userId: string,
) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    select: {
      id: true,
      tenantId: true,
      status: true,
      property: { select: { ownerId: true } },
    },
  });

  if (!booking) {
    throw new NotFoundError("Booking not found.");
  }

  const isTenant = booking.tenantId === userId;
  const isOwner = booking.property.ownerId === userId;

  if (!isTenant && !isOwner) {
    throw new ForbiddenError("You do not have access to this booking.");
  }

  return booking;
}

/** Only the property owner may verify payments (PRD §5.5 rule 5). */
export async function assertPaymentVerifier(
  paymentId: string,
  userId: string,
) {
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    select: {
      id: true,
      payerId: true,
      status: true,
      booking: {
        select: { property: { select: { ownerId: true } } },
      },
      invoice: {
        select: { lease: { select: { roomUnit: { select: { room: { select: { property: { select: { ownerId: true } } } } } } } } },
      },
    },
  });

  if (!payment) {
    throw new NotFoundError("Payment not found.");
  }

  const ownerId =
    payment.booking?.property.ownerId ??
    payment.invoice?.lease.roomUnit.room.property.ownerId;

  if (ownerId !== userId) {
    throw new ForbiddenError("Only the property owner can verify this payment.");
  }

  return payment;
}
