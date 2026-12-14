import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { SearchX } from "lucide-react";

import { requireRole } from "@/server/policies/auth-guard";
import { ROLES } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { PageHeader, PageStack } from "@/components/layouts/dashboard-shell";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { formatDateTime } from "@/modules/owner/lib/format";
import {
  clearSearchHistoryAction,
  deleteSearchHistoryAction,
} from "@/modules/tenant/actions/history.actions";
import { summarizeSearch } from "@/modules/tenant/lib/search-summary";
import { getSearchHistory } from "@/modules/tenant/queries";

type SearchHistoryRow = Awaited<ReturnType<typeof getSearchHistory>>[number];

function reopenHref(row: SearchHistoryRow) {
  const params = new URLSearchParams();
  if (row.query) params.set("q", row.query);
  if (row.districtSlug) params.set("district", row.districtSlug);
  if (row.minPrice !== null) params.set("minPrice", String(row.minPrice));
  if (row.maxPrice !== null) params.set("maxPrice", String(row.maxPrice));
  if (row.boardingType) params.set("boardingType", row.boardingType);
  const facilityIds = Array.isArray(row.facilityIds)
    ? row.facilityIds.filter((id): id is string => typeof id === "string")
    : [];
  if (facilityIds.length > 0) params.set("facilities", facilityIds.join(","));
  if (row.availableOnly) params.set("availability", "true");
  if (row.sort && row.sort !== "newest") params.set("sort", row.sort);
  if (row.page > 1) params.set("page", String(row.page));
  const query = params.toString();
  return query ? `/search?${query}` : "/search";
}

function HistorySkeleton() {
  return (
    <div role="status" aria-busy="true" className="space-y-3">
      <span className="sr-only">Memuat riwayat pencarian</span>
      {Array.from({ length: 4 }).map((_, index) => (
        <Skeleton key={index} className="h-20 w-full rounded-lg" />
      ))}
    </div>
  );
}

async function SearchHistorySection({ userId }: { userId: string }) {
  await connection();

  const [rows, districts, facilities] = await Promise.all([
    getSearchHistory(userId),
    prisma.district.findMany({
      where: { isActive: true },
      select: { slug: true, name: true },
    }),
    prisma.facility.findMany({
      where: { isActive: true },
      select: { id: true, name: true },
    }),
  ]);

  if (rows.length === 0) {
    return (
      <EmptyState
        icon={<SearchX />}
        title="Belum ada riwayat pencarian"
        description="Pencarian dengan filter yang Anda jalankan saat masuk akan tersimpan di sini agar mudah dibuka kembali."
        action={
          <Button asChild>
            <Link href="/search">Cari kost</Link>
          </Button>
        }
      />
    );
  }

  const districtNameBySlug = new Map(
    districts.map((district) => [district.slug, district.name]),
  );
  const facilityNameById = new Map(
    facilities.map((facility) => [facility.id, facility.name]),
  );

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <form action={clearSearchHistoryAction}>
          <Button type="submit" variant="outline" size="sm">
            Hapus semua riwayat
          </Button>
        </form>
      </div>

      <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
        {rows.map((row) => {
          const facilityNames = Array.isArray(row.facilityIds)
            ? row.facilityIds.flatMap((id) =>
                typeof id === "string" && facilityNameById.has(id)
                  ? [facilityNameById.get(id) as string]
                  : [],
              )
            : [];

          return (
            <li
              key={row.id}
              className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">
                  {summarizeSearch({
                    query: row.query,
                    districtSlug: row.districtSlug,
                    districtName: row.districtSlug
                      ? (districtNameBySlug.get(row.districtSlug) ?? null)
                      : null,
                    minPrice: row.minPrice,
                    maxPrice: row.maxPrice,
                    boardingType: row.boardingType,
                    facilityNames,
                    availableOnly: row.availableOnly,
                    sort: row.sort,
                  })}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {formatDateTime(row.createdAt)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Button asChild variant="secondary" size="sm">
                  <Link href={reopenHref(row)}>Buka kembali</Link>
                </Button>
                <form action={deleteSearchHistoryAction.bind(null, row.id)}>
                  <Button type="submit" variant="ghost" size="sm">
                    Hapus
                  </Button>
                </form>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export const instant = false;

export default async function TenantSearchHistoryPage() {
  const user = await requireRole(ROLES.TENANT);

  return (
    <PageStack>
      <PageHeader
        title="Riwayat pencarian"
        description="Pencarian terakhir Anda, siap dibuka kembali kapan saja."
      />

      <Suspense fallback={<HistorySkeleton />}>
        <SearchHistorySection userId={user.id} />
      </Suspense>
    </PageStack>
  );
}
