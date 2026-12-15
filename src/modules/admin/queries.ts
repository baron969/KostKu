import type {
  PropertyStatus,
  ReportStatus,
  UserRole,
} from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";

export async function getAdminOverviewStats() {
  const [
    totalUsers,
    owners,
    tenants,
    admins,
    properties,
    publishedProperties,
    nonActiveProperties,
    rooms,
    bookings,
    openReports,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: "OWNER" } }),
    prisma.user.count({ where: { role: "TENANT" } }),
    prisma.user.count({ where: { role: "ADMIN" } }),
    prisma.property.count(),
    prisma.property.count({ where: { status: "PUBLISHED" } }),
    prisma.property.count({ where: { status: { not: "PUBLISHED" } } }),
    prisma.roomUnit.count(),
    prisma.booking.count(),
    prisma.report.count({ where: { status: "OPEN" } }),
  ]);

  return {
    totalUsers,
    owners,
    tenants,
    admins,
    properties,
    publishedProperties,
    nonActiveProperties,
    rooms,
    bookings,
    openReports,
  };
}

export async function getAdminUsers(params: {
  q?: string;
  role?: UserRole;
}) {
  return prisma.user.findMany({
    where: {
      ...(params.role ? { role: params.role } : {}),
      ...(params.q
        ? {
            OR: [
              { name: { contains: params.q } },
              { email: { contains: params.q } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      phone: true,
      role: true,
      status: true,
      createdAt: true,
      _count: {
        select: { properties: true, bookings: true, favorites: true },
      },
    },
  });
}

export type AdminUserActivityItem = {
  id: string;
  title: string;
  detail: string;
  at: Date;
};

/** Recent recorded activity of one user across the relations that carry dates. */
async function getUserActivity(userId: string): Promise<AdminUserActivityItem[]> {
  const [views, searches, contacts, favorites, reports] = await Promise.all([
    prisma.propertyView.findMany({
      where: { viewerId: userId },
      orderBy: { viewedAt: "desc" },
      take: 5,
      select: { id: true, viewedAt: true, property: { select: { name: true } } },
    }),
    prisma.searchHistory.findMany({
      where: { tenantId: userId },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, query: true, districtSlug: true, createdAt: true },
    }),
    prisma.ownerContactEvent.findMany({
      where: { tenantId: userId },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, createdAt: true, property: { select: { name: true } } },
    }),
    prisma.favorite.findMany({
      where: { tenantId: userId },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, createdAt: true, property: { select: { name: true } } },
    }),
    prisma.report.findMany({
      where: { reporterId: userId },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, title: true, createdAt: true },
    }),
  ]);

  return [
    ...views.map((view) => ({
      id: `view-${view.id}`,
      title: `Melihat ${view.property.name}`,
      detail: "Halaman detail kost",
      at: view.viewedAt,
    })),
    ...searches.map((search) => ({
      id: `search-${search.id}`,
      title: "Mencari kost",
      detail:
        [search.query, search.districtSlug].filter(Boolean).join(" · ") ||
        "Tanpa kata kunci",
      at: search.createdAt,
    })),
    ...contacts.map((contact) => ({
      id: `contact-${contact.id}`,
      title: `Menghubungi pemilik ${contact.property.name}`,
      detail: "WhatsApp pemilik kost",
      at: contact.createdAt,
    })),
    ...favorites.map((favorite) => ({
      id: `favorite-${favorite.id}`,
      title: `Menyimpan ${favorite.property.name} ke favorit`,
      detail: "Kost favorit",
      at: favorite.createdAt,
    })),
    ...reports.map((report) => ({
      id: `report-${report.id}`,
      title: `Melaporkan: ${report.title}`,
      detail: "Laporan pengaduan",
      at: report.createdAt,
    })),
  ]
    .sort((a, b) => b.at.getTime() - a.at.getTime())
    .slice(0, 10);
}

export async function getAdminUserDetail(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      emailVerified: true,
      image: true,
      phone: true,
      role: true,
      status: true,
      showWhatsAppContact: true,
      createdAt: true,
      profile: { select: { address: true, birthDate: true } },
      properties: {
        orderBy: { updatedAt: "desc" },
        take: 20,
        select: {
          id: true,
          name: true,
          slug: true,
          status: true,
          district: { select: { name: true } },
          _count: { select: { rooms: true } },
        },
      },
      _count: {
        select: {
          properties: true,
          bookings: true,
          favorites: true,
          notifications: true,
        },
      },
    },
  });

  if (!user) return null;

  const [reportsFiled, activities] = await Promise.all([
    prisma.report.count({ where: { reporterId: userId } }),
    getUserActivity(userId),
  ]);

  return { user, reportsFiled, activities };
}

export async function getAdminProperties(params: {
  q?: string;
  status?: PropertyStatus;
  reportedOnly?: boolean;
  ownerId?: string;
}) {
  return prisma.property.findMany({
    where: {
      ...(params.ownerId ? { ownerId: params.ownerId } : {}),
      ...(params.status ? { status: params.status } : {}),
      ...(params.q
        ? {
            OR: [
              { name: { contains: params.q } },
              { address: { contains: params.q } },
              { district: { name: { contains: params.q } } },
            ],
          }
        : {}),
      ...(params.reportedOnly
        ? {
            reports: {
              some: { status: { in: ["OPEN", "IN_PROGRESS"] as ReportStatus[] } },
            },
          }
        : {}),
    },
    orderBy: { updatedAt: "desc" },
    take: 100,
    select: {
      id: true,
      name: true,
      slug: true,
      status: true,
      boardingType: true,
      updatedAt: true,
      district: { select: { name: true } },
      owner: { select: { id: true, name: true, email: true } },
      images: {
        take: 1,
        orderBy: { sortOrder: "asc" },
        select: { imageUrl: true },
      },
      _count: {
        select: {
          rooms: true,
          reports: {
            where: { status: { in: ["OPEN", "IN_PROGRESS"] as ReportStatus[] } },
          },
        },
      },
    },
  });
}

export async function getAdminPropertyDetail(propertyId: string) {
  return prisma.property.findUnique({
    where: { id: propertyId },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      address: true,
      status: true,
      boardingType: true,
      createdAt: true,
      updatedAt: true,
      district: { select: { id: true, name: true, slug: true } },
      owner: {
        select: { id: true, name: true, email: true, phone: true, image: true },
      },
      images: {
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        select: { id: true, imageUrl: true, sortOrder: true },
      },
      facilities: {
        select: { facility: { select: { id: true, name: true } } },
      },
      rules: {
        orderBy: { createdAt: "asc" },
        select: { id: true, title: true, description: true, isActive: true },
      },
      rooms: {
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          name: true,
          description: true,
          facilities: {
            select: { facility: { select: { id: true, name: true } } },
          },
          rentalOptions: {
            orderBy: { durationMonths: "asc" },
            select: {
              id: true,
              durationMonths: true,
              price: true,
              dpAmount: true,
              isActive: true,
            },
          },
          units: {
            orderBy: { unitCode: "asc" },
            select: { id: true, unitCode: true, status: true },
          },
        },
      },
      reports: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          category: true,
          status: true,
          createdAt: true,
          reporter: { select: { id: true, name: true } },
        },
      },
      _count: { select: { favorites: true, views: true } },
    },
  });
}

const AUDIT_SELECT = {
  id: true,
  action: true,
  entityType: true,
  entityId: true,
  metadata: true,
  ipAddress: true,
  createdAt: true,
  actor: { select: { id: true, name: true, email: true, role: true } },
} as const;

/** Most recent admin actions, optionally scoped to one entity. */
export async function getRecentAuditLogs(
  take = 10,
  entity?: { entityType: string; entityId: string },
) {
  return prisma.auditLog.findMany({
    where: entity
      ? { entityType: entity.entityType, entityId: entity.entityId }
      : {},
    orderBy: { createdAt: "desc" },
    take,
    select: AUDIT_SELECT,
  });
}

export async function getAdminOpenReports(take = 5) {
  return prisma.report.findMany({
    where: { status: "OPEN" },
    orderBy: { createdAt: "desc" },
    take,
    select: {
      id: true,
      title: true,
      category: true,
      createdAt: true,
      property: { select: { name: true } },
      reporter: { select: { name: true } },
    },
  });
}
