import { prisma } from "@/lib/prisma";
import { BLOCKING_BOOKING_STATUSES } from "@/modules/booking/lib/date-overlap";
import type { PropertyStatus } from "@/generated/prisma/enums";

/**
 * Owner dashboard queries.
 *
 * All of these are read-only and scoped by `ownerId` — never by an id that
 * arrived from the client alone. Callers wrap them in `<Suspense>` because
 * `cacheComponents` treats a Prisma query as uncached runtime data.
 */

const JAKARTA = "Asia/Jakarta";

export type Occupancy = {
  totalUnits: number;
  availableUnits: number;
  occupiedUnits: number;
};

export type DailyViews = {
  key: string;
  label: string;
  showLabel: boolean;
  count: number;
};

export type OwnerActivity = {
  id: string;
  kind: "booking" | "payment";
  title: string;
  detail: string;
  at: Date;
  href: string;
};

export type OwnerPropertySummary = {
  id: string;
  name: string;
  slug: string;
  status: PropertyStatus;
  boardingType: string;
  districtName: string;
  cover: string | null;
  roomCount: number;
  occupancy: Occupancy;
  viewsLast30: number;
};

export type OwnerDashboardData = {
  propertyCount: number;
  occupancy: Occupancy;
  pendingBookings: number;
  pendingPayments: number;
  viewsLast30: number;
  viewsPrevious30: number;
  dailyViews: DailyViews[];
  peakDayKey: string | null;
  properties: OwnerPropertySummary[];
  activities: OwnerActivity[];
};

export type OwnerPropertyListItem = OwnerPropertySummary & {
  address: string;
  updatedAt: Date;
};

function startOfUtcDay(date: Date) {
  const value = new Date(date);
  value.setUTCHours(0, 0, 0, 0);
  return value;
}

function daysAgo(day: Date, amount: number) {
  const value = new Date(day);
  value.setUTCDate(value.getUTCDate() - amount);
  return value;
}

/** `YYYY-MM-DD` in the viewer's timezone, so day buckets match the UI. */
function jakartaDateKey(date: Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: JAKARTA,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/**
 * A unit is occupied when an active lease or a blocking booking covers today.
 * `PENDING` bookings deliberately do not block a unit.
 */
async function getOccupiedUnitIds(ownerId: string, today: Date) {
  const unitScope = { room: { property: { ownerId } } };

  const [leases, bookings] = await Promise.all([
    prisma.lease.findMany({
      where: {
        status: "ACTIVE",
        startDate: { lte: today },
        endDate: { gt: today },
        roomUnit: unitScope,
      },
      select: { roomUnitId: true },
    }),
    prisma.booking.findMany({
      where: {
        status: { in: [...BLOCKING_BOOKING_STATUSES] },
        startDate: { lte: today },
        endDate: { gt: today },
        property: { ownerId },
      },
      select: { roomUnitId: true },
    }),
  ]);

  return new Set([
    ...leases.map((lease) => lease.roomUnitId),
    ...bookings.map((booking) => booking.roomUnitId),
  ]);
}

function buildDailyViews(rows: { viewedAt: Date }[]): DailyViews[] {
  const counts = new Map<string, number>();

  for (const row of rows) {
    const key = jakartaDateKey(row.viewedAt);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  const now = new Date();
  const days: DailyViews[] = [];

  for (let offset = 13; offset >= 0; offset -= 1) {
    const date = new Date(now.getTime() - offset * 24 * 60 * 60 * 1000);
    const key = jakartaDateKey(date);

    days.push({
      key,
      label: new Intl.DateTimeFormat("id-ID", {
        timeZone: JAKARTA,
        day: "2-digit",
      }).format(date),
      showLabel: offset === 0 || offset % 3 === 0,
      count: counts.get(key) ?? 0,
    });
  }

  return days;
}

export async function getOwnerDashboardData(
  ownerId: string,
): Promise<OwnerDashboardData> {
  const today = startOfUtcDay(new Date());
  const start30 = daysAgo(today, 29);
  const previousStart = daysAgo(today, 59);

  const [
    units,
    properties,
    viewRows,
    previousViews,
    pendingBookings,
    pendingPayments,
    recentBookings,
    recentPayments,
    occupiedIds,
  ] = await Promise.all([
    prisma.roomUnit.findMany({
      where: { room: { property: { ownerId } } },
      select: {
        id: true,
        status: true,
        room: { select: { propertyId: true } },
      },
    }),
    prisma.property.findMany({
      where: { ownerId },
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        name: true,
        slug: true,
        status: true,
        boardingType: true,
        district: { select: { name: true } },
        images: {
          take: 1,
          orderBy: { sortOrder: "asc" },
          select: { imageUrl: true },
        },
        rooms: { select: { id: true } },
      },
    }),
    prisma.propertyView.findMany({
      where: {
        property: { ownerId },
        viewedAt: { gte: start30 },
      },
      select: { propertyId: true, viewedAt: true },
    }),
    prisma.propertyView.count({
      where: {
        property: { ownerId },
        viewedAt: { gte: previousStart, lt: start30 },
      },
    }),
    prisma.booking.count({
      where: { property: { ownerId }, status: "PENDING" },
    }),
    prisma.payment.count({
      where: {
        status: "PENDING_REVIEW",
        booking: { property: { ownerId } },
      },
    }),
    prisma.booking.findMany({
      where: { property: { ownerId } },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        createdAt: true,
        status: true,
        tenant: { select: { name: true } },
        property: { select: { name: true } },
      },
    }),
    prisma.payment.findMany({
      where: {
        booking: { property: { ownerId } },
        status: "PENDING_REVIEW",
      },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        createdAt: true,
        amount: true,
        payer: { select: { name: true } },
        booking: { select: { property: { select: { name: true } } } },
      },
    }),
    getOccupiedUnitIds(ownerId, today),
  ]);

  const unitsByProperty = new Map<string, typeof units>();
  for (const unit of units) {
    const list = unitsByProperty.get(unit.room.propertyId) ?? [];
    list.push(unit);
    unitsByProperty.set(unit.room.propertyId, list);
  }

  const viewsByProperty = new Map<string, number>();
  for (const view of viewRows) {
    viewsByProperty.set(
      view.propertyId,
      (viewsByProperty.get(view.propertyId) ?? 0) + 1,
    );
  }

  const summaries: OwnerPropertySummary[] = properties.map((property) => {
    const propertyUnits = unitsByProperty.get(property.id) ?? [];
    const occupiedUnits = propertyUnits.filter((unit) =>
      occupiedIds.has(unit.id),
    ).length;

    return {
      id: property.id,
      name: property.name,
      slug: property.slug,
      status: property.status,
      boardingType: property.boardingType,
      districtName: property.district.name,
      cover: property.images[0]?.imageUrl ?? null,
      roomCount: property.rooms.length,
      occupancy: {
        totalUnits: propertyUnits.length,
        occupiedUnits,
        availableUnits: propertyUnits.filter(
          (unit) => unit.status === "ACTIVE" && !occupiedIds.has(unit.id),
        ).length,
      },
      viewsLast30: viewsByProperty.get(property.id) ?? 0,
    };
  });

  const occupancy: Occupancy = {
    totalUnits: units.length,
    occupiedUnits: units.filter((unit) => occupiedIds.has(unit.id)).length,
    availableUnits: units.filter(
      (unit) => unit.status === "ACTIVE" && !occupiedIds.has(unit.id),
    ).length,
  };

  const dailyViews = buildDailyViews(viewRows);
  const peak = dailyViews.reduce<DailyViews | null>(
    (highest, day) => (!highest || day.count > highest.count ? day : highest),
    null,
  );

  const activities: OwnerActivity[] = [
    ...recentBookings.map((booking) => ({
      id: `booking-${booking.id}`,
      kind: "booking" as const,
      title: `Booking baru dari ${booking.tenant.name}`,
      detail: `${booking.property.name} · ${bookingStatusLabel(booking.status)}`,
      at: booking.createdAt,
      href: "/owner/bookings",
    })),
    ...recentPayments.map((payment) => ({
      id: `payment-${payment.id}`,
      kind: "payment" as const,
      title: `Pembayaran dari ${payment.payer.name}`,
      detail: `${payment.booking?.property.name ?? "Properti"} · Rp${Number(
        payment.amount,
      ).toLocaleString("id-ID")} menunggu verifikasi`,
      at: payment.createdAt,
      href: "/owner/payments",
    })),
  ]
    .sort((a, b) => b.at.getTime() - a.at.getTime())
    .slice(0, 6);

  return {
    propertyCount: properties.length,
    occupancy,
    pendingBookings,
    pendingPayments,
    viewsLast30: viewRows.length,
    viewsPrevious30: previousViews,
    dailyViews,
    peakDayKey: peak && peak.count > 0 ? peak.key : null,
    properties: summaries,
    activities,
  };
}

export async function getOwnerPropertyList(
  ownerId: string,
  status?: PropertyStatus,
): Promise<OwnerPropertyListItem[]> {
  const today = startOfUtcDay(new Date());
  const start30 = daysAgo(today, 29);

  const [properties, occupiedIds] = await Promise.all([
    prisma.property.findMany({
      where: { ownerId, ...(status ? { status } : {}) },
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        name: true,
        slug: true,
        status: true,
        boardingType: true,
        address: true,
        updatedAt: true,
        district: { select: { name: true } },
        images: {
          take: 1,
          orderBy: { sortOrder: "asc" },
          select: { imageUrl: true },
        },
        rooms: {
          select: { units: { select: { id: true, status: true } } },
        },
        views: {
          where: { viewedAt: { gte: start30 } },
          select: { id: true },
        },
      },
    }),
    getOccupiedUnitIds(ownerId, today),
  ]);

  return properties.map((property) => {
    const units = property.rooms.flatMap((room) => room.units);
    const occupiedUnits = units.filter((unit) =>
      occupiedIds.has(unit.id),
    ).length;

    return {
      id: property.id,
      name: property.name,
      slug: property.slug,
      status: property.status,
      boardingType: property.boardingType,
      districtName: property.district.name,
      cover: property.images[0]?.imageUrl ?? null,
      address: property.address,
      updatedAt: property.updatedAt,
      roomCount: property.rooms.length,
      occupancy: {
        totalUnits: units.length,
        occupiedUnits,
        availableUnits: units.filter(
          (unit) => unit.status === "ACTIVE" && !occupiedIds.has(unit.id),
        ).length,
      },
      viewsLast30: property.views.length,
    };
  });
}

export async function getOwnerPropertyForEdit(ownerId: string, id: string) {
  return prisma.property.findFirst({
    where: { id, ownerId },
    select: {
      id: true,
      name: true,
      description: true,
      address: true,
      districtId: true,
      boardingType: true,
      status: true,
      slug: true,
      updatedAt: true,
    },
  });
}

export async function getOwnerProfile(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      name: true,
      email: true,
      phone: true,
      image: true,
      createdAt: true,
      profile: { select: { address: true, birthDate: true } },
    },
  });
}

export async function getOwnerDistricts() {
  return prisma.district.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
}

/** Counts that decide whether a property may be hard-deleted. */
export async function getPropertyDeleteBlockers(
  ownerId: string,
  propertyId: string,
) {
  const [bookings, reports, reviews, leases] = await Promise.all([
    prisma.booking.count({ where: { propertyId, property: { ownerId } } }),
    prisma.report.count({ where: { propertyId, property: { ownerId } } }),
    prisma.review.count({ where: { propertyId, property: { ownerId } } }),
    prisma.lease.count({
      where: { roomUnit: { room: { propertyId, property: { ownerId } } } },
    }),
  ]);

  return { bookings, reports, reviews, leases };
}

function bookingStatusLabel(status: string) {
  switch (status) {
    case "PENDING":
      return "menunggu keputusan Anda";
    case "APPROVED":
      return "menunggu pembayaran";
    case "PAYMENT_REVIEW":
      return "bukti bayar menunggu verifikasi";
    case "CONFIRMED":
      return "sudah dikonfirmasi";
    case "REJECTED":
      return "ditolak";
    case "CANCELLED":
      return "dibatalkan";
    case "EXPIRED":
      return "kedaluwarsa";
    case "COMPLETED":
      return "selesai";
    default:
      return status.toLowerCase();
  }
}
