import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Bell, Bookmark, CalendarCheck, ReceiptText } from "lucide-react";

import { requireRole } from "@/server/policies/auth-guard";
import { ROLES } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { PageHeader, PageStack } from "@/components/layouts/dashboard-shell";
import { FavoriteButton } from "@/components/public/favorite-button";
import { PropertyCard } from "@/components/public/property-card";
import { StatCard } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/feedback";
import { StatGrid, StatGridSkeleton } from "@/components/shared/stat-grid";
import {
  getFavoritePropertyIds,
  getRecentlyViewedProperties,
  getRecommendedProperties,
  getTenantActivity,
} from "@/modules/tenant/queries";
import { ActivityList } from "@/modules/tenant/components/activity-list";

async function TenantStats({ tenantId }: { tenantId: string }) {
  await connection();

  const [activeBookings, unpaidInvoices, favorites, unreadNotifications] =
    await Promise.all([
      prisma.booking.count({
        where: { tenantId, status: { in: ["APPROVED", "PAYMENT_REVIEW", "CONFIRMED"] } },
      }),
      prisma.invoice.count({
        where: {
          status: { in: ["UNPAID", "OVERDUE"] },
          lease: { tenantId },
        },
      }),
      prisma.favorite.count({ where: { tenantId } }),
      prisma.notification.count({ where: { userId: tenantId, isRead: false } }),
    ]);

  return (
    <StatGrid>
      <StatCard
        label="Booking Aktif"
        value={activeBookings}
        icon={<CalendarCheck />}
      />
      <StatCard
        label="Tagihan Belum Dibayar"
        value={unpaidInvoices}
        hint={unpaidInvoices > 0 ? "Segera selesaikan pembayaran" : undefined}
        icon={<ReceiptText />}
      />
      <StatCard label="Kost Favorit" value={favorites} icon={<Bookmark />} />
      <StatCard
        label="Notifikasi Baru"
        value={unreadNotifications}
        icon={<Bell />}
      />
    </StatGrid>
  );
}

function TenantWidgetsSkeleton() {
  return (
    <div role="status" aria-busy="true" className="space-y-8">
      <span className="sr-only">Memuat ringkasan aktivitas Anda</span>
      <div className="space-y-3">
        <Skeleton className="h-5 w-44" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-lg border border-border bg-surface"
            >
              <Skeleton className="aspect-[4/3] w-full rounded-none" />
              <div className="space-y-2 p-5">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-24" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="space-y-3">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-52 w-full rounded-lg" />
      </div>
    </div>
  );
}

async function TenantWidgets({ tenantId }: { tenantId: string }) {
  await connection();

  const [recentlyViewed, recommendation, activities] = await Promise.all([
    getRecentlyViewedProperties(tenantId, 3),
    getRecommendedProperties(tenantId, 3),
    getTenantActivity(tenantId, 5),
  ]);
  const favoriteIds = await getFavoritePropertyIds(tenantId, [
    ...recentlyViewed.map((property) => property.id),
    ...recommendation.properties.map((property) => property.id),
  ]);

  if (
    recentlyViewed.length === 0 &&
    recommendation.properties.length === 0 &&
    activities.length === 0
  ) {
    return null;
  }

  return (
    <div className="space-y-8">
      {recentlyViewed.length > 0 ? (
        <section aria-labelledby="terakhir-dilihat">
          <h2
            id="terakhir-dilihat"
            className="text-base font-semibold tracking-tight text-foreground"
          >
            Terakhir dilihat
          </h2>
          <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {recentlyViewed.map((property) => (
              <li key={property.id} className="h-full">
                <PropertyCard
                  property={property}
                  favoriteSlot={
                    <FavoriteButton
                      propertyId={property.id}
                      initialFavorite={favoriteIds.has(property.id)}
                    />
                  }
                />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {recommendation.properties.length > 0 ? (
        <section aria-labelledby="rekomendasi-kost">
          <h2
            id="rekomendasi-kost"
            className="text-base font-semibold tracking-tight text-foreground"
          >
            {recommendation.personalized
              ? "Rekomendasi untuk Anda"
              : "Kost terbaru"}
          </h2>
          {recommendation.personalized ? (
            <p className="mt-1 text-sm text-muted-foreground">
              Berdasarkan kost yang Anda lihat dan favoritkan.
            </p>
          ) : null}
          <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {recommendation.properties.map((property) => (
              <li key={property.id} className="h-full">
                <PropertyCard
                  property={property}
                  favoriteSlot={
                    <FavoriteButton
                      propertyId={property.id}
                      initialFavorite={favoriteIds.has(property.id)}
                    />
                  }
                />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {activities.length > 0 ? (
        <section aria-labelledby="aktivitas-terbaru">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2
              id="aktivitas-terbaru"
              className="text-base font-semibold tracking-tight text-foreground"
            >
              Aktivitas terbaru
            </h2>
            <Link
              href="/tenant/activity"
              className="text-sm font-medium text-terra-text underline decoration-terra/40 underline-offset-4 hover:decoration-terra"
            >
              Lihat semua aktivitas
            </Link>
          </div>
          <div className="mt-4">
            <ActivityList items={activities} />
          </div>
        </section>
      ) : null}
    </div>
  );
}

export default async function TenantDashboardPage() {
  const user = await requireRole(ROLES.TENANT);

  return (
    <PageStack>
      <PageHeader
        title="Ringkasan aktivitas"
        description={`Selamat datang, ${user.name}. Ringkasan booking, tagihan, dan notifikasi Anda.`}
      />

      <Suspense fallback={<StatGridSkeleton count={4} />}>
        <TenantStats tenantId={user.id} />
      </Suspense>

      <Suspense fallback={<TenantWidgetsSkeleton />}>
        <TenantWidgets tenantId={user.id} />
      </Suspense>
    </PageStack>
  );
}
