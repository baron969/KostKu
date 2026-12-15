import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { SearchX, TriangleAlert } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/layouts/public-shell";
import { SearchHistoryTracker } from "@/components/tenant/search-history-tracker";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { FavoriteButton } from "@/components/public/favorite-button";
import { PropertyCard } from "@/components/public/property-card";
import { ROLES } from "@/lib/permissions";
import { publicPageMetadata } from "@/lib/seo";
import { getSession } from "@/lib/session";
import { cn } from "@/lib/cn";
import {
  normalizeSearchParams,
  type NormalizedSearchParams,
} from "@/lib/search-params";
import {
  searchPublishedProperties,
  SEARCH_PAGE_SIZE,
} from "@/modules/public/queries";
import { getFavoritePropertyIds } from "@/modules/tenant/queries";

export const metadata = publicPageMetadata({
  title: "Cari Kost",
  description:
    "Cari kost di Kota Padang berdasarkan kecamatan atau nama jalan. Lihat harga kamar, fasilitas, dan aturan sebelum datang.",
  path: "/search",
});

type ParamValue = string | string[] | undefined;
type SearchParams = Promise<{
  q?: ParamValue;
  district?: ParamValue;
  minPrice?: ParamValue;
  maxPrice?: ParamValue;
  boardingType?: ParamValue;
  facilities?: ParamValue;
  availability?: ParamValue;
  sort?: ParamValue;
  page?: ParamValue;
}>;

function first(value: ParamValue) {
  return typeof value === "string" ? value : undefined;
}

function hasActiveFilters(filters: NormalizedSearchParams) {
  return Boolean(
    filters.q ||
      filters.district ||
      filters.minPrice !== undefined ||
      filters.maxPrice !== undefined ||
      filters.boardingType ||
      (filters.facilities && filters.facilities.length > 0) ||
      filters.availableOnly ||
      (filters.sort && filters.sort !== "newest"),
  );
}

function searchHref(filters: NormalizedSearchParams) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.district) params.set("district", filters.district);
  if (filters.minPrice !== undefined)
    params.set("minPrice", String(filters.minPrice));
  if (filters.maxPrice !== undefined)
    params.set("maxPrice", String(filters.maxPrice));
  if (filters.boardingType) params.set("boardingType", filters.boardingType);
  if (filters.facilities && filters.facilities.length > 0)
    params.set("facilities", filters.facilities.join(","));
  if (filters.availableOnly) params.set("availability", "true");
  if (filters.sort && filters.sort !== "newest") params.set("sort", filters.sort);
  if (filters.page && filters.page > 1) params.set("page", String(filters.page));
  const query = params.toString();
  return query ? `/search?${query}` : "/search";
}

/** Page numbers to render, with `null` marking an ellipsis gap. */
function pageWindow(page: number, totalPages: number): (number | null)[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }
  const kept = new Set(
    [1, totalPages, page - 1, page, page + 1].filter(
      (value) => value >= 1 && value <= totalPages,
    ),
  );
  const pages = [...kept].sort((a, b) => a - b);
  const result: (number | null)[] = [];
  for (const value of pages) {
    const previous = result[result.length - 1];
    if (previous !== null && previous !== undefined && value > previous + 1) {
      result.push(null);
    }
    result.push(value);
  }
  return result;
}

async function SearchControls({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const params = await searchParams;
  const filters = normalizeSearchParams({
    q: first(params.q),
    district: first(params.district),
    minPrice: first(params.minPrice),
    maxPrice: first(params.maxPrice),
    boardingType: first(params.boardingType),
    facilities: params.facilities,
    availability: first(params.availability),
    sort: first(params.sort),
  });

  const [districts, facilities] = await Promise.all([
    prisma.district.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { slug: true, name: true },
    }),
    prisma.facility.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  const chip =
    "inline-flex min-h-11 items-center rounded-sm border px-3 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
  const checkboxChip =
    "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-border bg-surface px-3 text-sm text-foreground transition-colors duration-150 hover:border-border-strong focus-within:outline-none focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background has-checked:border-primary has-checked:bg-primary-soft";
  const checkboxInput = "size-4 shrink-0 cursor-pointer accent-terra";
  const labelClass = "text-sm font-medium text-foreground";

  return (
    <div className="space-y-4">
      <form
        action="/search"
        method="get"
        className="space-y-4 rounded-xl border border-border bg-surface p-5 sm:p-6"
      >
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_14rem_auto] sm:items-end">
          <div>
            <label htmlFor="search-q" className={labelClass}>
              Kata kunci
            </label>
            <Input
              id="search-q"
              name="q"
              type="search"
              defaultValue={filters.q ?? ""}
              placeholder="Nama kost atau jalan"
              className="mt-2"
            />
          </div>

          <div>
            <label htmlFor="search-district" className={labelClass}>
              Kecamatan
            </label>
            <Select
              id="search-district"
              name="district"
              defaultValue={filters.district ?? ""}
              className="mt-2"
            >
              <option value="">Semua kecamatan</option>
              {districts.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </Select>
          </div>

          <Button type="submit" className="w-full sm:w-auto">
            Cari kost
          </Button>
        </div>

        <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="search-min-price" className={labelClass}>
              Harga minimum
            </label>
            <Input
              id="search-min-price"
              name="minPrice"
              type="number"
              min={1}
              inputMode="numeric"
              defaultValue={filters.minPrice ?? ""}
              placeholder="Rp0"
              className="mt-2"
            />
          </div>

          <div>
            <label htmlFor="search-max-price" className={labelClass}>
              Harga maksimum
            </label>
            <Input
              id="search-max-price"
              name="maxPrice"
              type="number"
              min={1}
              inputMode="numeric"
              defaultValue={filters.maxPrice ?? ""}
              placeholder="Rp0"
              className="mt-2"
            />
          </div>

          <div>
            <label htmlFor="search-boarding-type" className={labelClass}>
              Tipe kost
            </label>
            <Select
              id="search-boarding-type"
              name="boardingType"
              defaultValue={filters.boardingType ?? ""}
              className="mt-2"
            >
              <option value="">Semua tipe</option>
              <option value="MALE">Kost Putra</option>
              <option value="FEMALE">Kost Putri</option>
              <option value="MIXED">Kost Campur</option>
            </Select>
          </div>

          <div>
            <label htmlFor="search-sort" className={labelClass}>
              Urutkan
            </label>
            <Select
              id="search-sort"
              name="sort"
              defaultValue={filters.sort ?? "newest"}
              className="mt-2"
            >
              <option value="newest">Terbaru</option>
              <option value="priceAsc">Harga terendah</option>
              <option value="priceDesc">Harga tertinggi</option>
            </Select>
          </div>
        </div>

        <div className="space-y-3 border-t border-border pt-4">
          <label className={cn(checkboxChip, "w-fit")}>
            <input
              type="checkbox"
              name="availability"
              value="true"
              defaultChecked={Boolean(filters.availableOnly)}
              className={checkboxInput}
            />
            Hanya yang tersedia
          </label>

          {facilities.length > 0 ? (
            <fieldset>
              <legend className={labelClass}>Fasilitas</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {facilities.map((facility) => (
                  <label key={facility.id} className={checkboxChip}>
                    <input
                      type="checkbox"
                      name="facilities"
                      value={facility.id}
                      defaultChecked={Boolean(
                        filters.facilities?.includes(facility.id),
                      )}
                      className={checkboxInput}
                    />
                    {facility.name}
                  </label>
                ))}
              </div>
            </fieldset>
          ) : null}
        </div>
      </form>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <nav aria-label="Filter kecamatan" className="flex flex-wrap gap-2">
          <Link
            href={searchHref({ ...filters, district: undefined, page: 1 })}
            aria-current={!filters.district ? "page" : undefined}
            className={cn(
              chip,
              !filters.district
                ? "border-primary bg-primary font-medium text-primary-foreground"
                : "border-border bg-surface hover:bg-accent",
            )}
          >
            Semua
          </Link>
          {districts.map((item) => {
            const active = filters.district === item.slug;

            return (
              <Link
                key={item.slug}
                href={searchHref({ ...filters, district: item.slug, page: 1 })}
                aria-current={active ? "page" : undefined}
                className={cn(
                  chip,
                  active
                    ? "border-primary bg-primary font-medium text-primary-foreground"
                    : "border-border bg-surface hover:bg-accent",
                )}
              >
                {item.name}
              </Link>
            );
          })}
        </nav>

        {hasActiveFilters(filters) ? (
          <Link
            href="/search"
            className="text-sm font-medium text-terra-text underline underline-offset-4 transition-colors hover:text-terra-text-hover"
          >
            Reset filter
          </Link>
        ) : null}
      </div>
    </div>
  );
}

async function SearchResults({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const params = await searchParams;
  const filters = normalizeSearchParams({
    q: first(params.q),
    district: first(params.district),
    minPrice: first(params.minPrice),
    maxPrice: first(params.maxPrice),
    boardingType: first(params.boardingType),
    facilities: params.facilities,
    availability: first(params.availability),
    sort: first(params.sort),
    page: first(params.page),
  });

  let result;
  try {
    result = await searchPublishedProperties(filters);
  } catch {
    return (
      <EmptyState
        icon={<TriangleAlert />}
        title="Hasil pencarian gagal dimuat"
        description="Terjadi gangguan saat mengambil daftar kost. Coba muat ulang pencarian, atau reset filter bila masalah berlanjut."
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Button asChild>
              <Link href={searchHref(filters)}>Coba lagi</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/search">Reset filter</Link>
            </Button>
          </div>
        }
      />
    );
  }

  const { properties, total, page, totalPages } = result;
  const session = await getSession();
  const canRecordSearch = session?.user.role === ROLES.TENANT;
  const favoriteIds = canRecordSearch
    ? await getFavoritePropertyIds(
        session.user.id,
        properties.map((property) => property.id),
      )
    : new Set<string>();

  if (total === 0) {
    return (
      <EmptyState
        icon={<SearchX />}
        title="Belum ada kost yang cocok"
        description={
          hasActiveFilters(filters)
            ? "Tidak ada kost yang cocok dengan filter yang dipilih. Coba longgarkan harga atau fasilitas, atau reset filter untuk melihat semua kost."
            : "Belum ada kost yang dipublikasikan. Coba kembali lagi nanti saat pemilik menambahkan kost baru."
        }
        action={
          hasActiveFilters(filters) ? (
            <Link
              href="/search"
              className="text-sm font-medium text-terra-text underline underline-offset-4"
            >
              Reset filter
            </Link>
          ) : undefined
        }
      />
    );
  }

  const pageChip =
    "inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm border px-3 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

  return (
    <div className="space-y-5">
      {canRecordSearch ? <SearchHistoryTracker filters={filters} /> : null}

      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="text-sm text-muted-foreground" role="status">
          Menampilkan {properties.length} dari {total} kost
          {filters.q ? ` untuk “${filters.q}”` : ""}
          {totalPages > 1 ? ` · halaman ${page} dari ${totalPages}` : ""}
        </p>
        <p className="text-xs text-muted-foreground">
          Status ketersediaan adalah potret hari ini dan dapat berubah.
        </p>
      </div>

      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {properties.map((property, index) => (
          <li key={property.id} className="h-full">
            <PropertyCard
              property={property}
              eager={index === 0}
              favoriteSlot={
                canRecordSearch ? (
                  <FavoriteButton
                    propertyId={property.id}
                    initialFavorite={favoriteIds.has(property.id)}
                  />
                ) : undefined
              }
            />
          </li>
        ))}
      </ul>

      {totalPages > 1 ? (
        <nav
          aria-label="Halaman pencarian"
          className="flex flex-wrap items-center justify-center gap-2 pt-2"
        >
          {page > 1 ? (
            <Link
              href={searchHref({ ...filters, page: page - 1 })}
              className={cn(pageChip, "border-border bg-surface hover:bg-accent")}
            >
              Sebelumnya
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className={cn(pageChip, "cursor-not-allowed border-border bg-surface text-muted-foreground opacity-60")}
            >
              Sebelumnya
            </span>
          )}

          {pageWindow(page, totalPages).map((value, index) =>
            value === null ? (
              <span
                key={`gap-${index}`}
                aria-hidden="true"
                className="px-1 text-muted-foreground"
              >
                …
              </span>
            ) : value === page ? (
              <span
                key={value}
                aria-current="page"
                className={cn(
                  pageChip,
                  "border-primary bg-primary font-medium text-primary-foreground",
                )}
              >
                {value}
              </span>
            ) : (
              <Link
                key={value}
                href={searchHref({ ...filters, page: value })}
                aria-label={`Halaman ${value}`}
                className={cn(pageChip, "border-border bg-surface hover:bg-accent")}
              >
                {value}
              </Link>
            ),
          )}

          {page < totalPages ? (
            <Link
              href={searchHref({ ...filters, page: page + 1 })}
              className={cn(pageChip, "border-border bg-surface hover:bg-accent")}
            >
              Berikutnya
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className={cn(pageChip, "cursor-not-allowed border-border bg-surface text-muted-foreground opacity-60")}
            >
              Berikutnya
            </span>
          )}
        </nav>
      ) : null}

      {total > SEARCH_PAGE_SIZE ? (
        <p className="sr-only">
          {total} kost ditemukan dalam {totalPages} halaman.
        </p>
      ) : null}
    </div>
  );
}

function ControlsSkeleton() {
  return (
    <div role="status" aria-busy="true" className="space-y-4">
      <span className="sr-only">Memuat filter</span>
      <div className="space-y-4 rounded-xl border border-border bg-surface p-5 sm:p-6">
        <div className="grid gap-4 rounded-xl border border-border bg-surface p-5 sm:grid-cols-[minmax(0,1fr)_14rem_auto] sm:items-end sm:p-6">
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-10 w-full" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-10 w-full" />
          </div>
          <Skeleton className="h-10 w-24" />
        </div>
        <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-10 w-full" />
            </div>
          ))}
        </div>
        <div className="space-y-3 border-t border-border pt-4">
          <Skeleton className="h-11 w-48" />
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-11 w-28" />
            ))}
          </div>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 8 }).map((_, index) => (
          <Skeleton key={index} className="h-11 w-24 rounded-sm" />
        ))}
      </div>
    </div>
  );
}

function ResultsSkeleton() {
  return (
    <div role="status" aria-busy="true" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <span className="sr-only">Memuat hasil pencarian</span>
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-lg border border-border bg-surface"
        >
          <Skeleton className="aspect-[4/3] w-full rounded-none" />
          <div className="space-y-2 p-5">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function SearchPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <PublicShell>
      <div className="space-y-6">
        <div>
          <h1 className="type-section text-primary">Cari kost di Padang</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Cari berdasarkan nama kost, jalan, atau kecamatan. Saring dengan
            harga, tipe, fasilitas, dan ketersediaan kamar.
          </p>
        </div>

        {/* `searchParams` is runtime data — must resolve inside Suspense. */}
        <Suspense fallback={<ControlsSkeleton />}>
          <SearchControls searchParams={searchParams} />
        </Suspense>

        <Suspense fallback={<ResultsSkeleton />}>
          <SearchResults searchParams={searchParams} />
        </Suspense>
      </div>
    </PublicShell>
  );
}
