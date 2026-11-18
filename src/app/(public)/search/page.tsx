import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { MapPin, SearchX } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/layouts/public-shell";
import { Badge } from "@/components/ui/badge";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { cn } from "@/lib/cn";

export const metadata = {
  title: "Cari Kost",
};

type SearchParams = Promise<{ district?: string }>;

async function DistrictFilter({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const { district } = await searchParams;

  const districts = await prisma.district.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { slug: true, name: true },
  });

  const chip =
    "inline-flex min-h-9 items-center rounded-full border px-3.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

  return (
    <nav aria-label="Filter kecamatan" className="flex flex-wrap gap-2">
      <Link
        href="/search"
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
            href={`/search?district=${item.slug}`}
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
  );
}

async function SearchResults({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const { district } = await searchParams;

  const properties = await prisma.property.findMany({
    where: {
      status: "PUBLISHED",
      ...(district ? { district: { slug: district } } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 24,
    select: {
      id: true,
      name: true,
      slug: true,
      address: true,
      district: { select: { name: true } },
      rooms: {
        take: 1,
        select: {
          rentalOptions: {
            where: { isActive: true },
            orderBy: { price: "asc" },
            take: 1,
            select: { price: true },
          },
        },
      },
    },
  });

  if (properties.length === 0) {
    return (
      <EmptyState
        icon={<SearchX />}
        title="Belum ada kost yang cocok"
        description="Coba pilih kecamatan lain, atau kembali lagi nanti saat pemilik menambahkan kost baru."
        action={
          <Link
            href="/search"
            className="text-sm font-medium text-primary underline underline-offset-4"
          >
            Lihat semua kost
          </Link>
        }
      />
    );
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {properties.map((property) => {
        const price = property.rooms[0]?.rentalOptions[0]?.price;

        return (
          <li key={property.id}>
            <Link
              href={`/kost/${property.slug}`}
              className="group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-surface transition-colors hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <div className="aspect-video w-full bg-surface-muted" />
              <div className="flex flex-1 flex-col gap-1 p-4">
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="size-3.5" aria-hidden="true" />
                  {property.district.name}
                </p>
                <p className="leading-tight font-semibold text-foreground">
                  {property.name}
                </p>
                <p className="line-clamp-1 text-sm text-muted-foreground">
                  {property.address}
                </p>
                <div className="mt-auto pt-2">
                  {price ? (
                    <p className="text-sm font-semibold tabular-nums text-foreground">
                      Rp{Number(price).toLocaleString("id-ID")}
                      <span className="text-xs font-normal text-muted-foreground">
                        /bulan
                      </span>
                    </p>
                  ) : (
                    <Badge tone="neutral">Harga belum tersedia</Badge>
                  )}
                </div>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function FilterSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="flex flex-wrap gap-2"
    >
      <span className="sr-only">Memuat filter</span>
      {Array.from({ length: 8 }).map((_, index) => (
        <Skeleton key={index} className="h-9 w-24 rounded-full" />
      ))}
    </div>
  );
}

function ResultsSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      <span className="sr-only">Memuat hasil pencarian</span>
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-lg border border-border bg-surface"
        >
          <Skeleton className="aspect-video w-full rounded-none" />
          <div className="space-y-2 p-4">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-24" />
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
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Cari Kost
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Pilih kecamatan untuk mempersempit hasil pencarian.
          </p>
        </div>

        {/* `searchParams` is runtime data — must resolve inside Suspense. */}
        <Suspense fallback={<FilterSkeleton />}>
          <DistrictFilter searchParams={searchParams} />
        </Suspense>

        <Suspense fallback={<ResultsSkeleton />}>
          <SearchResults searchParams={searchParams} />
        </Suspense>
      </div>
    </PublicShell>
  );
}
