import { cache } from "react";

import { prisma } from "@/lib/prisma";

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
      name: true,
      slug: true,
      description: true,
      address: true,
      boardingType: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      district: { select: { name: true, slug: true } },
      owner: { select: { name: true } },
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
