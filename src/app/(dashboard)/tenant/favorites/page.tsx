import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Bookmark } from "lucide-react";

import { requireRole } from "@/server/policies/auth-guard";
import { ROLES } from "@/lib/permissions";
import { PageHeader, PageStack } from "@/components/layouts/dashboard-shell";
import { FavoriteButton } from "@/components/public/favorite-button";
import { PropertyCard } from "@/components/public/property-card";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { getFavoriteProperties } from "@/modules/tenant/queries";

export const instant = false;

function FavoritesSkeleton() {
  return (
    <div role="status" aria-busy="true" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <span className="sr-only">Memuat kost favorit</span>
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
  );
}

async function FavoritesSection({ tenantId }: { tenantId: string }) {
  await connection();

  const properties = await getFavoriteProperties(tenantId);

  if (properties.length === 0) {
    return (
      <EmptyState
        icon={<Bookmark />}
        title="Belum ada kost favorit"
        description="Tekan ikon hati pada kartu kost untuk menyimpannya di sini agar mudah dibandingkan nanti."
        action={
          <Button asChild>
            <Link href="/search">Cari kost</Link>
          </Button>
        }
      />
    );
  }

  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {properties.map((property) => (
        <li key={property.id} className="h-full">
          <PropertyCard
            property={property}
            favoriteSlot={
              <FavoriteButton propertyId={property.id} initialFavorite />
            }
          />
        </li>
      ))}
    </ul>
  );
}

export default async function TenantFavoritesPage() {
  const user = await requireRole(ROLES.TENANT);

  return (
    <PageStack>
      <PageHeader
        title="Kost Favorit"
        description="Kost yang Anda simpan untuk dibandingkan dan dihubungi nanti. Tekan ikon hati lagi untuk melepasnya."
      />
      <Suspense fallback={<FavoritesSkeleton />}>
        <FavoritesSection tenantId={user.id} />
      </Suspense>
    </PageStack>
  );
}
