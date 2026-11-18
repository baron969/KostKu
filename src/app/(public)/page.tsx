import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { ArrowRight, MapPin } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/feedback";
import { PublicShell, homeForRole } from "@/components/layouts/public-shell";

async function DistrictGrid() {
  // Prisma's MariaDB adapter reads Date.now() while acquiring a connection.
  // Without this marker the query starts during static-shell prerendering and
  // trips cacheComponents' "unstable value" guard.
  await connection();

  const districts = await prisma.district.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true },
  });

  if (districts.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Daftar kecamatan belum tersedia.
      </p>
    );
  }

  return (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
      {districts.map((district) => (
        <li key={district.id}>
          <Link
            href={`/search?district=${district.slug}`}
            className="flex min-h-11 items-center gap-2 rounded-md border border-border bg-surface px-3 py-2.5 text-sm text-foreground transition-colors hover:border-border-strong hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <MapPin
              className="size-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <span className="truncate">{district.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function DistrictGridSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4"
    >
      <span className="sr-only">Memuat daftar kecamatan</span>
      {Array.from({ length: 8 }).map((_, index) => (
        <Skeleton key={index} className="h-11" />
      ))}
    </div>
  );
}

export const instant = false;

export default async function HomePage() {
  const session = await getSession();

  return (
    <PublicShell session={Boolean(session)}>
      <section className="py-10 sm:py-16">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-xs font-medium text-primary-soft-foreground">
            <MapPin className="size-3.5" aria-hidden="true" />
            Kota Padang
          </p>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            Temukan kost yang tepat di Kota Padang
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
            Cari berdasarkan kecamatan, harga, fasilitas, dan ketersediaan
            kamar. Bandingkan pilihan dan ajukan booking langsung ke pemilik.
          </p>

          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/search">
                Mulai cari kost
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/register">Daftarkan kost Anda</Link>
            </Button>
          </div>

          {session ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Anda sudah masuk.{" "}
              <Link
                href={homeForRole(session.user.role)}
                className="font-medium text-primary underline underline-offset-4"
              >
                Buka dashboard
              </Link>
            </p>
          ) : null}
        </div>
      </section>

      <section className="border-t border-border pt-8">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          Jelajahi per kecamatan
        </h2>
        <p className="mt-1 mb-4 text-sm text-muted-foreground">
          Pilih kecamatan untuk melihat kost yang tersedia di sekitarnya.
        </p>
        <Suspense fallback={<DistrictGridSkeleton />}>
          <DistrictGrid />
        </Suspense>
      </section>
    </PublicShell>
  );
}
