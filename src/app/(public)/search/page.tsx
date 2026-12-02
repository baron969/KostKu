import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { SearchX } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/layouts/public-shell";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { PropertyCard } from "@/components/public/property-card";
import { Reveal } from "@/components/shared/reveal";
import { publicPageMetadata } from "@/lib/seo";
import { cn } from "@/lib/cn";
import { propertyCardSelect } from "@/modules/public/queries";

export const metadata = publicPageMetadata({
  title: "Cari Kost",
  description:
    "Cari kost di Kota Padang berdasarkan kecamatan atau nama jalan. Lihat harga kamar, fasilitas, dan aturan sebelum datang.",
  path: "/search",
});

type ParamValue = string | string[] | undefined;
type SearchParams = Promise<{ district?: ParamValue; q?: ParamValue }>;

function first(value: ParamValue) {
  return typeof value === "string" ? value : undefined;
}

function searchHref({
  district,
  q,
}: {
  district?: string;
  q?: string;
}) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (district) params.set("district", district);
  const query = params.toString();
  return query ? `/search?${query}` : "/search";
}

async function SearchControls({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await connection();
  const params = await searchParams;
  const district = first(params.district);
  const q = first(params.q);

  const districts = await prisma.district.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { slug: true, name: true },
  });

  const chip =
    "inline-flex min-h-9 items-center rounded-full border px-3.5 text-sm transition-all duration-200 ease-soft hover:-translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

  return (
    <div className="space-y-4">
      <form
        action="/search"
        method="get"
        className="grid gap-4 rounded-lg border border-border bg-surface p-4 sm:grid-cols-[minmax(0,1fr)_14rem_auto] sm:items-end sm:p-5"
      >
        <div>
          <label htmlFor="search-q" className="text-sm font-medium text-foreground">
            Kata kunci
          </label>
          <Input
            id="search-q"
            name="q"
            type="search"
            defaultValue={q ?? ""}
            placeholder="Nama kost atau jalan"
            className="mt-2"
          />
        </div>

        <div>
          <label
            htmlFor="search-district"
            className="text-sm font-medium text-foreground"
          >
            Kecamatan
          </label>
          <Select
            id="search-district"
            name="district"
            defaultValue={district ?? ""}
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
      </form>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <nav aria-label="Filter kecamatan" className="flex flex-wrap gap-2">
          <Link
            href={searchHref({ q })}
            aria-current={!district ? "page" : undefined}
            className={cn(
              chip,
              !district
                ? "border-primary bg-primary font-medium text-primary-foreground"
                : "border-border-strong bg-surface text-foreground hover:bg-accent",
            )}
          >
            Semua
          </Link>
          {districts.map((item) => {
            const active = district === item.slug;

            return (
              <Link
                key={item.slug}
                href={searchHref({ district: item.slug, q })}
                aria-current={active ? "page" : undefined}
                className={cn(
                  chip,
                  active
                    ? "border-primary bg-primary font-medium text-primary-foreground"
                    : "border-border-strong bg-surface text-foreground hover:bg-accent",
                )}
              >
                {item.name}
              </Link>
            );
          })}
        </nav>

        {q || district ? (
          <Link
            href="/search"
            className="text-sm font-medium text-terra-text underline underline-offset-4 transition-colors hover:text-terra-text/80"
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
  const district = first(params.district);
  const keyword = first(params.q)?.trim();

  const properties = await prisma.property.findMany({
    where: {
      status: "PUBLISHED",
      ...(district ? { district: { slug: district } } : {}),
      ...(keyword
        ? {
            OR: [
              { name: { contains: keyword } },
              { address: { contains: keyword } },
              { district: { name: { contains: keyword } } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 24,
    select: propertyCardSelect,
  });

  if (properties.length === 0) {
    return (
      <EmptyState
        icon={<SearchX />}
        title="Belum ada kost yang cocok"
        description={
          keyword
            ? `Tidak ada kost yang cocok dengan “${keyword}”. Coba kata kunci lain atau pilih kecamatan yang berbeda.`
            : "Coba pilih kecamatan lain, atau kembali lagi nanti saat pemilik menambahkan kost baru."
        }
        action={
          <Link
            href="/search"
            className="text-sm font-medium text-terra-text underline underline-offset-4"
          >
            Lihat semua kost
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      <p className="font-mono text-xs text-muted-foreground" role="status">
        Menampilkan {properties.length} kost
        {keyword ? ` untuk “${keyword}”` : ""}.
      </p>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {properties.map((property, index) => (
          <li key={property.id} className="h-full">
            <Reveal delay={Math.min(index, 5) * 60} className="h-full">
              <PropertyCard property={property} />
            </Reveal>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ControlsSkeleton() {
  return (
    <div role="status" aria-busy="true" className="space-y-4">
      <span className="sr-only">Memuat filter</span>
      <div className="grid gap-4 rounded-lg border border-border bg-surface p-4 sm:grid-cols-[minmax(0,1fr)_14rem_auto] sm:items-end sm:p-5">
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
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 8 }).map((_, index) => (
          <Skeleton key={index} className="h-9 w-24 rounded-full" />
        ))}
      </div>
    </div>
  );
}

function ResultsSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
    >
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
          <p className="flex items-center gap-2 font-mono text-xs text-terra-text">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-terra" />
            Katalog Kota Padang
          </p>
          <h1 className="type-section mt-3 text-primary">Cari Kost di Padang</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Cari berdasarkan nama kost, jalan, atau kecamatan.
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
