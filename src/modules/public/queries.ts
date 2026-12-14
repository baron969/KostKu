import { cache } from "react";

import {
  getAvailabilityState,
  startOfUtcDay,
  summarizeUnitAvailability,
  type AvailabilityState,
  type UnitAvailabilityInput,
} from "@/lib/availability";
import { prisma } from "@/lib/prisma";
import type { BoardingType } from "@/generated/prisma/enums";
import type { NormalizedSearchParams } from "@/lib/search-params";
import { BLOCKING_BOOKING_STATUSES } from "@/modules/booking/lib/date-overlap";

/**
 * Shared public queries.
 *
 * `cache` dedupes a call made by both `generateMetadata` and the page body in
 * the same request. Every caller still has to mark the request as dynamic with
 * `await connection()` before querying.
 */
export const propertyCardSelect = {
  id: true,
  name: true,
  slug: true,
  address: true,
  boardingType: true,
  district: { select: { name: true } },
  images: { orderBy: { sortOrder: "asc" }, take: 1, select: { imageUrl: true } },
  facilities: {
    take: 4,
    orderBy: { facility: { name: "asc" } },
    select: { facility: { select: { name: true } } },
  },
  rooms: {
    select: {
      rentalOptions: {
        where: { isActive: true },
        select: { durationMonths: true, price: true },
      },
    },
  },
} as const;

export type PropertyAvailability = {
  state: AvailabilityState;
  availableUnits: number;
  totalActiveUnits: number;
};

/**
 * Card select for list pages: the shared card fields plus unit overlap rows
 * (active lease or blocking booking covering today) so availability can be
 * summarised with `summarizeUnitAvailability` without a second query.
 */
function propertyListSelect(today: Date) {
  const covering = { startDate: { lte: today }, endDate: { gt: today } };
  return {
    ...propertyCardSelect,
    createdAt: true,
    rooms: {
      select: {
        units: {
          select: {
            status: true,
            leases: {
              where: { status: "ACTIVE" as const, ...covering },
              select: { id: true },
            },
            bookings: {
              where: {
                status: { in: [...BLOCKING_BOOKING_STATUSES] },
                ...covering,
              },
              select: { id: true },
            },
          },
        },
        rentalOptions: {
          where: { isActive: true },
          select: { durationMonths: true, price: true },
        },
      },
    },
  };
}

function withAvailability<
  T extends { rooms: { units: UnitAvailabilityInput[] }[] },
>(properties: readonly T[]) {
  return properties.map((property) => {
    const units = property.rooms.flatMap((room) => room.units);
    const summary = summarizeUnitAvailability(units);
    const availability: PropertyAvailability = {
      state: getAvailabilityState(summary),
      availableUnits: summary.availableUnits,
      totalActiveUnits: summary.totalActiveUnits,
    };
    return { ...property, availability };
  });
}

function cheapestActivePrice(property: {
  rooms: { rentalOptions: { price: unknown }[] }[];
}): number | null {
  const prices = property.rooms
    .flatMap((room) => room.rentalOptions.map((option) => Number(option.price)))
    .filter((price) => Number.isFinite(price));
  return prices.length > 0 ? Math.min(...prices) : null;
}

export const SEARCH_PAGE_SIZE = 12;

type PropertyListRow = Awaited<
  ReturnType<
    typeof prisma.property.findMany<{ select: ReturnType<typeof propertyListSelect> }>
  >
>[number];

export type PropertySearchResult = {
  properties: (PropertyListRow & { availability: PropertyAvailability })[];
  total: number;
  page: number;
  totalPages: number;
};

/**
 * Published catalogue search (TDD §11): filtering happens in the database,
 * including price (any active rental option inside the range) and
 * availability (an ACTIVE unit with no overlapping active lease or blocking
 * booking today, per TDD §11.3). Price sorting uses each property's
 * cheapest active option; properties without one sort last in both
 * directions. Callers must `await connection()` first, like every other
 * query in this module.
 */
export async function searchPublishedProperties(
  filters: NormalizedSearchParams,
): Promise<PropertySearchResult> {
  const today = startOfUtcDay();
  const covering = { startDate: { lte: today }, endDate: { gt: today } };
  const select = propertyListSelect(today);

  const where = {
    status: "PUBLISHED" as const,
    ...(filters.district ? { district: { slug: filters.district } } : {}),
    ...(filters.q
      ? {
          OR: [
            { name: { contains: filters.q } },
            { address: { contains: filters.q } },
            { district: { name: { contains: filters.q } } },
          ],
        }
      : {}),
    ...(filters.boardingType
      ? { boardingType: filters.boardingType }
      : {}),
    ...(filters.facilities
      ? {
          AND: filters.facilities.map((facilityId) => ({
            facilities: { some: { facilityId } },
          })),
        }
      : {}),
    ...(filters.minPrice !== undefined || filters.maxPrice !== undefined
      ? {
          rooms: {
            some: {
              rentalOptions: {
                some: {
                  isActive: true,
                  price: {
                    gte: filters.minPrice,
                    lte: filters.maxPrice,
                  },
                },
              },
            },
          },
        }
      : {}),
    ...(filters.availableOnly
      ? {
          rooms: {
            some: {
              units: {
                some: {
                  status: "ACTIVE" as const,
                  leases: {
                    none: { status: "ACTIVE" as const, ...covering },
                  },
                  bookings: {
                    none: {
                      status: { in: [...BLOCKING_BOOKING_STATUSES] },
                      ...covering,
                    },
                  },
                },
              },
            },
          },
        }
      : {}),
  };

  const total = await prisma.property.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / SEARCH_PAGE_SIZE));
  const page = Math.min(Math.max(filters.page ?? 1, 1), totalPages);
  const sort = filters.sort ?? "newest";

  const properties =
    sort === "newest"
      ? await prisma.property.findMany({
          where,
          orderBy: { createdAt: "desc" },
          skip: (page - 1) * SEARCH_PAGE_SIZE,
          take: SEARCH_PAGE_SIZE,
          select,
        })
      : await prisma.property
          .findMany({ where, orderBy: { createdAt: "desc" }, select })
          .then((all) =>
            all
              .sort((a, b) => {
                const priceA = cheapestActivePrice(a);
                const priceB = cheapestActivePrice(b);
                if (priceA === null && priceB === null) {
                  return b.createdAt.getTime() - a.createdAt.getTime();
                }
                if (priceA === null) return 1;
                if (priceB === null) return -1;
                if (priceA !== priceB) {
                  return sort === "priceAsc"
                    ? priceA - priceB
                    : priceB - priceA;
                }
                return b.createdAt.getTime() - a.createdAt.getTime();
              })
              .slice((page - 1) * SEARCH_PAGE_SIZE, page * SEARCH_PAGE_SIZE),
          );

  return { properties: withAvailability(properties), total, page, totalPages };
}

/**
 * Similar published listings for a detail page: same district first, then
 * same boarding type, newest first, excluding the property itself.
 */
export async function getSimilarProperties(current: {
  id: string;
  districtId: string;
  boardingType: BoardingType;
}) {
  const today = startOfUtcDay();
  const select = propertyListSelect(today);

  const primary = await prisma.property.findMany({
    where: {
      status: "PUBLISHED",
      districtId: current.districtId,
      id: { not: current.id },
    },
    orderBy: { createdAt: "desc" },
    take: 3,
    select,
  });

  if (primary.length >= 3) return withAvailability(primary);

  const fill = await prisma.property.findMany({
    where: {
      status: "PUBLISHED",
      boardingType: current.boardingType,
      id: { notIn: [current.id, ...primary.map((property) => property.id)] },
    },
    orderBy: { createdAt: "desc" },
    take: 3 - primary.length,
    select,
  });

  return withAvailability([...primary, ...fill]);
}

export const getFeaturedProperties = cache(async () => {
  return prisma.property.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { createdAt: "desc" },
    take: 3,
    select: propertyCardSelect,
  });
});

export const getActiveDistricts = cache(async () => {
  return prisma.district.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true },
  });
});

export const getDistrictPropertyCounts = cache(async () => {
  const groups = await prisma.property.groupBy({
    by: ["districtId"],
    where: { status: "PUBLISHED" },
    _count: { _all: true },
  });

  return new Map(groups.map((group) => [group.districtId, group._count._all]));
});

export const getPublicStats = cache(async () => {
  const [districts, facilities, publishedProperties] = await Promise.all([
    prisma.district.count({ where: { isActive: true } }),
    prisma.facility.count({ where: { isActive: true } }),
    prisma.property.count({ where: { status: "PUBLISHED" } }),
  ]);

  return { districts, facilities, publishedProperties };
});

export const getPropertyBySlug = cache(async (slug: string) => {
  return prisma.property.findUnique({
    where: { slug },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      address: true,
      boardingType: true,
      status: true,
      districtId: true,
      createdAt: true,
      updatedAt: true,
      district: { select: { name: true, slug: true } },
      owner: { select: { name: true, phone: true, showWhatsAppContact: true } },
      images: {
        orderBy: { sortOrder: "asc" },
        select: { imageUrl: true },
      },
      facilities: {
        orderBy: { facility: { name: "asc" } },
        select: { facility: { select: { name: true } } },
      },
      rules: {
        where: { isActive: true },
        orderBy: [{ createdAt: "asc" }, { title: "asc" }],
        select: { title: true, description: true },
      },
      rooms: {
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          name: true,
          description: true,
          units: {
            select: {
              status: true,
              leases: {
                where: {
                  status: "ACTIVE",
                  startDate: { lte: startOfUtcDay() },
                  endDate: { gt: startOfUtcDay() },
                },
                select: { id: true },
              },
              bookings: {
                where: {
                  status: { in: [...BLOCKING_BOOKING_STATUSES] },
                  startDate: { lte: startOfUtcDay() },
                  endDate: { gt: startOfUtcDay() },
                },
                select: { id: true },
              },
            },
          },
          facilities: {
            select: { facility: { select: { name: true } } },
          },
          rentalOptions: {
            where: { isActive: true },
            orderBy: { durationMonths: "asc" },
            select: { durationMonths: true, price: true, dpAmount: true },
          },
        },
      },
    },
  });
});
