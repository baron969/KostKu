import { prisma } from "@/lib/prisma";
import type { BoardingType } from "@/generated/prisma/enums";
import { propertyCardSelect } from "@/modules/public/queries";
import { summarizeSearch } from "@/modules/tenant/lib/search-summary";

/**
 * Tenant dashboard queries. Every row is scoped by the signed-in tenant id
 * from the session, never by a client-supplied id.
 */

export async function getTenantProfile(userId: string) {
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

export async function getFavoritePropertyIds(
  userId: string,
  propertyIds?: readonly string[],
): Promise<Set<string>> {
  const rows = await prisma.favorite.findMany({
    where: {
      tenantId: userId,
      ...(propertyIds && propertyIds.length > 0
        ? { propertyId: { in: [...propertyIds] } }
        : {}),
    },
    select: { propertyId: true },
  });
  return new Set(rows.map((row) => row.propertyId));
}

export async function getFavoriteProperties(userId: string) {
  const rows = await prisma.favorite.findMany({
    where: { tenantId: userId, property: { status: "PUBLISHED" } },
    orderBy: { createdAt: "desc" },
    select: { property: { select: propertyCardSelect } },
  });
  return rows.map((row) => row.property);
}

/** Latest published listings the tenant opened, one entry per property. */
export async function getRecentlyViewedProperties(
  userId: string,
  take = 3,
) {
  const views = await prisma.propertyView.findMany({
    where: { viewerId: userId, property: { status: "PUBLISHED" } },
    orderBy: { viewedAt: "desc" },
    take: 40,
    select: { propertyId: true, property: { select: propertyCardSelect } },
  });

  const seen = new Set<string>();
  const properties: (typeof views)[number]["property"][] = [];
  for (const view of views) {
    if (seen.has(view.propertyId)) continue;
    seen.add(view.propertyId);
    properties.push(view.property);
    if (properties.length >= take) break;
  }
  return properties;
}

/**
 * Recommendations from the tenant's own signals: districts and boarding
 * types of favourited and viewed listings weigh most. Tenants without any
 * history get the newest published listings. Favourited and already viewed
 * listings are excluded either way. `personalized` reports whether any
 * scored recommendation (as opposed to the newest-listings fallback) is in
 * the result, so callers can label the section honestly.
 */
export async function getRecommendedProperties(userId: string, take = 3) {
  const [favorites, views] = await Promise.all([
    prisma.favorite.findMany({
      where: { tenantId: userId },
      select: { propertyId: true },
    }),
    prisma.propertyView.findMany({
      where: { viewerId: userId },
      orderBy: { viewedAt: "desc" },
      take: 40,
      select: { propertyId: true },
    }),
  ]);

  const excludedIds = new Set([
    ...favorites.map((row) => row.propertyId),
    ...views.map((row) => row.propertyId),
  ]);

  const seedIds = [
    ...new Set([
      ...favorites.map((row) => row.propertyId),
      ...views.map((row) => row.propertyId),
    ]),
  ];
  if (seedIds.length === 0 && favorites.length === 0) {
    const properties = await prisma.property.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { createdAt: "desc" },
      take,
      select: propertyCardSelect,
    });
    return { properties, personalized: false };
  }

  const seeds = await prisma.property.findMany({
    where: { id: { in: seedIds } },
    select: { districtId: true, boardingType: true },
  });
  const districtWeights = new Map<string, number>();
  const typeWeights = new Map<string, number>();
  for (const seed of seeds) {
    districtWeights.set(
      seed.districtId,
      (districtWeights.get(seed.districtId) ?? 0) + 1,
    );
    typeWeights.set(
      seed.boardingType,
      (typeWeights.get(seed.boardingType) ?? 0) + 1,
    );
  }

  const candidates = await prisma.property.findMany({
    where: {
      status: "PUBLISHED",
      ...(excludedIds.size > 0 ? { id: { notIn: [...excludedIds] } } : {}),
      OR: [
        { districtId: { in: [...districtWeights.keys()] } },
        { boardingType: { in: [...typeWeights.keys()] as BoardingType[] } },
      ],
    },
    orderBy: { createdAt: "desc" },
    take: 24,
    select: { ...propertyCardSelect, districtId: true, createdAt: true },
  });

  const scored = candidates
    .map((property) => ({
      property,
      score:
        (districtWeights.get(property.districtId) ?? 0) * 2 +
        (typeWeights.get(property.boardingType) ?? 0),
    }))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.property.createdAt.getTime() - a.property.createdAt.getTime();
    })
    .slice(0, take)
    .map((entry) => entry.property);

  if (scored.length >= take) return { properties: scored, personalized: true };

  const fallback = await prisma.property.findMany({
    where: {
      status: "PUBLISHED",
      id: {
        notIn: [...excludedIds, ...scored.map((property) => property.id)],
      },
    },
    orderBy: { createdAt: "desc" },
    take: take - scored.length,
    select: propertyCardSelect,
  });
  return {
    properties: [...scored, ...fallback],
    personalized: scored.length > 0,
  };
}

export async function getSearchHistory(userId: string, take = 30) {
  return prisma.searchHistory.findMany({
    where: { tenantId: userId },
    orderBy: { createdAt: "desc" },
    take,
  });
}

export type TenantActivityItem = {
  id: string;
  kind: "view" | "favorite" | "search" | "contact";
  title: string;
  detail: string;
  at: Date;
  href: string;
};

/** Unified recent activity across views, favourites, searches, and contacts. */
export async function getTenantActivity(
  userId: string,
  take = 20,
): Promise<TenantActivityItem[]> {
  const propertyRef = {
    select: { name: true, slug: true },
  } as const;

  const [views, favorites, searches, contacts] = await Promise.all([
    prisma.propertyView.findMany({
      where: { viewerId: userId },
      orderBy: { viewedAt: "desc" },
      take: 30,
      select: {
        id: true,
        viewedAt: true,
        property: propertyRef,
      },
    }),
    prisma.favorite.findMany({
      where: { tenantId: userId },
      orderBy: { createdAt: "desc" },
      take: 30,
      select: { id: true, createdAt: true, property: propertyRef },
    }),
    prisma.searchHistory.findMany({
      where: { tenantId: userId },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
    prisma.ownerContactEvent.findMany({
      where: { tenantId: userId },
      orderBy: { createdAt: "desc" },
      take: 30,
      select: { id: true, createdAt: true, property: propertyRef },
    }),
  ]);

  const facilityIds = new Set<string>();
  for (const search of searches) {
    if (Array.isArray(search.facilityIds)) {
      for (const id of search.facilityIds) {
        if (typeof id === "string") facilityIds.add(id);
      }
    }
  }
  const facilityRows =
    facilityIds.size > 0
      ? await prisma.facility.findMany({
          where: { id: { in: [...facilityIds] } },
          select: { id: true, name: true },
        })
      : [];
  const facilityNameById = new Map(
    facilityRows.map((facility) => [facility.id, facility.name]),
  );

  const items: TenantActivityItem[] = [
    ...views.map((view) => ({
      id: `view-${view.id}`,
      kind: "view" as const,
      title: `Melihat ${view.property.name}`,
      detail: "Halaman detail kost",
      at: view.viewedAt,
      href: `/kost/${view.property.slug}`,
    })),
    ...favorites.map((favorite) => ({
      id: `favorite-${favorite.id}`,
      kind: "favorite" as const,
      title: `Menyimpan ${favorite.property.name} ke favorit`,
      detail: "Kost favorit",
      at: favorite.createdAt,
      href: `/kost/${favorite.property.slug}`,
    })),
    ...searches.map((search) => ({
      id: `search-${search.id}`,
      kind: "search" as const,
      title: "Mencari kost",
      detail: summarizeSearch({
        query: search.query,
        districtSlug: search.districtSlug,
        minPrice: search.minPrice,
        maxPrice: search.maxPrice,
        boardingType: search.boardingType,
        facilityNames: Array.isArray(search.facilityIds)
          ? search.facilityIds.flatMap((id) =>
              typeof id === "string" && facilityNameById.has(id)
                ? [facilityNameById.get(id) as string]
                : [],
            )
          : [],
        availableOnly: search.availableOnly,
        sort: search.sort,
      }),
      at: search.createdAt,
      href: "/search",
    })),
    ...contacts.map((contact) => ({
      id: `contact-${contact.id}`,
      kind: "contact" as const,
      title: `Menghubungi pemilik ${contact.property.name}`,
      detail: "WhatsApp pemilik kost",
      at: contact.createdAt,
      href: `/kost/${contact.property.slug}`,
    })),
  ];

  return items
    .sort((a, b) => b.at.getTime() - a.at.getTime())
    .slice(0, take);
}
