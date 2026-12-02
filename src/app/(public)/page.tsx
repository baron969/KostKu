import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import {
  Building2,
  ClipboardList,
  MapPin,
  Search,
  Wallet,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { PublicShell } from "@/components/layouts/public-shell";
import { StepList } from "@/components/layouts/public-page";
import { PropertyCard } from "@/components/public/property-card";
import { RoofMotif } from "@/components/public/roof-motif";
import { env } from "@/lib/env";
import { publicPageMetadata } from "@/lib/seo";
import { getSession } from "@/lib/session";
import { SITE } from "@/lib/site";
import {
  getActiveDistricts,
  getDistrictPropertyCounts,
  getFeaturedProperties,
  getPublicStats,
} from "@/modules/public/queries";

export const metadata = publicPageMetadata({
  title: "KostKU — Katalog Kost Kota Padang",
  description: SITE.description,
  path: "/",
  absoluteTitle: true,
});

export const instant = false;

async function HeroSearch() {
  await connection();
  const districts = await getActiveDistricts();

  return (
    <div className="rounded-lg bg-surface p-5 text-foreground shadow-lg sm:p-6">
      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="flex size-8 items-center justify-center rounded-full bg-primary-soft text-primary-soft-foreground"
        >
          <Search className="size-4" />
        </span>
        <p className="font-semibold tracking-tight">Mulai dari lokasi</p>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        Pilih kecamatan atau masukkan nama kost dan jalan.
      </p>

      <form action="/search" method="get" className="mt-5 space-y-4">
        <div>
          <label htmlFor="home-q" className="text-sm font-medium">
            Kata kunci{" "}
            <span className="font-normal text-muted-foreground">
              (opsional)
            </span>
          </label>
          <Input
            id="home-q"
            name="q"
            type="search"
            placeholder="Nama kost atau jalan"
            className="mt-1.5"
          />
        </div>

        <div>
          <label htmlFor="home-district" className="text-sm font-medium">
            Kecamatan
          </label>
          <Select
            id="home-district"
            name="district"
            defaultValue=""
            className="mt-1.5"
          >
            <option value="">Semua kecamatan</option>
            {districts.map((district) => (
              <option key={district.id} value={district.slug}>
                {district.name}
              </option>
            ))}
          </Select>
        </div>

        <Button type="submit" size="lg" className="w-full">
          Tampilkan kost
        </Button>
      </form>

      <p className="mt-3 text-xs text-muted-foreground">
        Anda dapat mengubah filter di halaman hasil.
      </p>
    </div>
  );
}

function HeroSearchSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="rounded-lg bg-surface p-5 shadow-lg sm:p-6"
    >
      <span className="sr-only">Memuat formulir pencarian</span>
      <div className="flex items-center gap-2">
        <Skeleton className="size-8 rounded-full" />
        <Skeleton className="h-4 w-32" />
      </div>
      <Skeleton className="mt-3 h-4 w-full" />
      <div className="mt-5 space-y-4">
        <div className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-10 w-full" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-10 w-full" />
        </div>
        <Skeleton className="h-11 w-full" />
      </div>
    </div>
  );
}

async function HomeStats() {
  await connection();
  const stats = await getPublicStats();

  const items = [
    {
      value: stats.districts,
      label: "kecamatan",
      description: "Cakupan Kota Padang",
    },
    {
      value: stats.facilities,
      label: "fasilitas",
      description: "Tercatat pada listing",
    },
    {
      value: stats.publishedProperties,
      label: "kost dipublikasikan",
      description: "Katalog saat ini",
    },
  ];

  return (
    <dl className="grid divide-y divide-border rounded-lg border border-border bg-surface sm:grid-cols-3 sm:divide-x sm:divide-y-0">
      {items.map((item) => (
        <div key={item.label} className="px-5 py-4">
          <dt className="text-xs text-muted-foreground">{item.description}</dt>
          <dd className="mt-0.5 flex items-baseline gap-2">
            <span className="text-2xl font-semibold tracking-tight tabular-nums text-foreground">
              {item.value}
            </span>
            <span className="text-sm font-medium text-foreground">
              {item.label}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

function StatsSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="grid divide-y divide-border rounded-lg border border-border bg-surface sm:grid-cols-3 sm:divide-x sm:divide-y-0"
    >
      <span className="sr-only">Memuat ringkasan katalog</span>
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="px-5 py-4">
          <Skeleton className="h-7 w-24" />
          <Skeleton className="mt-2 h-3 w-32" />
        </div>
      ))}
    </div>
  );
}

async function FeaturedProperties() {
  await connection();
  const properties = await getFeaturedProperties();

  if (properties.length === 0) {
    return (
      <EmptyState
        icon={<Building2 />}
        title="Belum ada kost yang dipublikasikan"
        description="Kost yang dipublikasikan pemilik akan muncul di sini. Sementara itu, Anda tetap bisa melihat daftar kecamatan di bawah."
        action={
          <Link
            href="#kecamatan"
            className="text-sm font-medium text-primary underline underline-offset-4"
          >
            Jelajahi per kecamatan
          </Link>
        }
      />
    );
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {properties.map((property) => (
        <PropertyCard key={property.id} property={property} />
      ))}
    </ul>
  );
}

function FeaturedSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      <span className="sr-only">Memuat kost terbaru</span>
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-lg border border-border bg-surface"
        >
          <Skeleton className="aspect-[16/10] w-full rounded-none" />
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

async function DistrictExplorer() {
  await connection();
  const [districts, counts] = await Promise.all([
    getActiveDistricts(),
    getDistrictPropertyCounts(),
  ]);

  if (districts.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Daftar kecamatan belum tersedia.
      </p>
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {districts.map((district) => {
        const count = counts.get(district.id) ?? 0;

        return (
          <li key={district.id}>
            <Link
              href={`/search?district=${district.slug}`}
              className="flex min-h-16 items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3 transition-colors hover:border-border-strong hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <MapPin
                className="size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                {district.name}
              </span>
              <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                {count > 0 ? `${count} kost` : "Belum ada"}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function DistrictExplorerSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3"
    >
      <span className="sr-only">Memuat daftar kecamatan</span>
      {Array.from({ length: 9 }).map((_, index) => (
        <Skeleton key={index} className="h-16" />
      ))}
    </div>
  );
}

const ADVANTAGES = [
  {
    icon: MapPin,
    title: "Lokasi yang spesifik",
    description:
      "Setiap kost terhubung ke satu kecamatan di Padang, bukan hanya nama kota. Anda bisa mulai dari wilayah yang paling dekat.",
  },
  {
    icon: Wallet,
    title: "Harga per durasi",
    description:
      "Harga kamar ditampilkan untuk durasi sewa yang tersedia, termasuk nominal DP yang tercatat pada listing.",
  },
  {
    icon: ClipboardList,
    title: "Fasilitas dan aturan",
    description:
      "Daftar fasilitas dan aturan kost ditampilkan di halaman detail, sebelum Anda memutuskan untuk datang.",
  },
] as const;

const HOW_IT_WORKS = [
  {
    title: "Pilih kecamatan",
    description:
      "Gunakan formulir di atas atau jelajahi daftar kecamatan untuk melihat kost di wilayah tertentu.",
  },
  {
    title: "Buka detail kost",
    description:
      "Periksa alamat, fasilitas, aturan, dan tipe kamar yang tersedia pada setiap listing.",
  },
  {
    title: "Bandingkan harga",
    description:
      "Lihat harga tiap durasi sewa dan nominal DP sebelum memilih kost yang paling sesuai.",
  },
];

export default async function HomePage() {
  const session = await getSession();
  const siteUrl = env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE.name,
      description: SITE.description,
      url: siteUrl,
      inLanguage: "id-ID",
      potentialAction: {
        "@type": "SearchAction",
        target: `${siteUrl}/search?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: SITE.name,
      url: siteUrl,
      areaServed: {
        "@type": "City",
        name: SITE.city,
        containedInPlace: {
          "@type": "AdministrativeArea",
          name: SITE.region,
        },
      },
    },
  ];

  return (
    <PublicShell session={Boolean(session)}>
      {/* Static JSON-LD, built only from constants above. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <section className="relative overflow-hidden rounded-xl bg-primary px-6 py-10 sm:px-10 sm:py-14 lg:px-12 lg:py-16">
        <RoofMotif className="pointer-events-none absolute -right-32 bottom-0 h-56 w-[46rem] text-primary-foreground/10 sm:h-72" />

        <div className="relative grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/20 px-3 py-1 text-xs font-medium text-primary-foreground/90">
              <MapPin className="size-3.5" aria-hidden="true" />
              {SITE.city}
            </p>

            <h1 className="mt-5 max-w-xl text-3xl font-bold tracking-tight text-balance text-primary-foreground sm:text-4xl lg:text-5xl">
              Cari kost di Padang tanpa menebak-nebak.
            </h1>

            <p className="mt-4 max-w-lg text-base leading-relaxed text-pretty text-primary-foreground/75 sm:text-lg">
              Lihat lokasi, harga kamar, fasilitas, dan aturan kost sebelum
              Anda datang. Semua listing berasal dari pemilik yang mendaftar di
              KostKU.
            </p>

            <div className="mt-7 flex flex-col gap-2 sm:flex-row">
              <Button asChild variant="secondary" size="lg">
                <Link href="/search">Cari kost sekarang</Link>
              </Button>
              <Button
                asChild
                variant="ghost"
                size="lg"
                className="text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground focus-visible:outline-primary-foreground"
              >
                <Link href="/cara-kerja">Baca cara kerja</Link>
              </Button>
            </div>
          </div>

          <Suspense fallback={<HeroSearchSkeleton />}>
            <HeroSearch />
          </Suspense>
        </div>
      </section>

      <div className="mt-6">
        <Suspense fallback={<StatsSkeleton />}>
          <HomeStats />
        </Suspense>
      </div>

      <section aria-labelledby="kost-terbaru" className="mt-14">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="kost-terbaru"
              className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
            >
              Kost yang baru dipublikasikan
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground sm:text-base">
              Listing terbaru dari pemilik di Kota Padang.
            </p>
          </div>
          <Link
            href="/search"
            className="text-sm font-medium text-primary underline underline-offset-4"
          >
            Lihat semua kost
          </Link>
        </div>

        <div className="mt-5">
          <Suspense fallback={<FeaturedSkeleton />}>
            <FeaturedProperties />
          </Suspense>
        </div>
      </section>

      <section
        id="kecamatan"
        aria-labelledby="kecamatan-title"
        className="mt-16 border-t border-border pt-10"
      >
        <h2
          id="kecamatan-title"
          className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
        >
          Jelajahi per kecamatan
        </h2>
        <p className="mt-1 mb-5 max-w-2xl text-sm text-muted-foreground sm:text-base">
          Pilih kecamatan untuk melihat kost yang dipublikasikan di wilayah
          tersebut.
        </p>
        <Suspense fallback={<DistrictExplorerSkeleton />}>
          <DistrictExplorer />
        </Suspense>
      </section>

      <section
        aria-labelledby="keunggulan"
        className="mt-16 border-t border-border pt-10"
      >
        <h2
          id="keunggulan"
          className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
        >
          Informasi yang membantu sebelum datang
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground sm:text-base">
          KostKU tidak menebak kebutuhan Anda. Kami menampilkan data yang
          dicatat pemilik pada listing.
        </p>

        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {ADVANTAGES.map((item) => (
            <div key={item.title}>
              <span
                aria-hidden="true"
                className="flex size-10 items-center justify-center rounded-md bg-primary-soft text-primary-soft-foreground"
              >
                <item.icon className="size-5" />
              </span>
              <h3 className="mt-3 font-semibold text-foreground">
                {item.title}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="cara-kerja"
        className="mt-16 rounded-xl border border-border bg-surface p-6 sm:p-8"
      >
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <div>
            <h2
              id="cara-kerja"
              className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
            >
              Tiga langkah sebelum memilih
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Mulai dari lokasi, lalu periksa detail yang paling menentukan.
            </p>
            <Link
              href="/cara-kerja"
              className="mt-4 inline-flex text-sm font-medium text-primary underline underline-offset-4"
            >
              Panduan lengkap
            </Link>
          </div>
          <StepList steps={HOW_IT_WORKS} />
        </div>
      </section>

      <section className="mt-16 rounded-xl bg-primary px-6 py-10 sm:px-10 sm:py-12">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-balance text-primary-foreground sm:text-3xl">
              Mulai dari satu kecamatan.
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-primary-foreground/75 sm:text-base">
              Cari kost yang sudah dipublikasikan di sekitar Anda, lalu
              bandingkan detailnya dengan tenang.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button asChild variant="secondary" size="lg">
              <Link href="/search">Cari kost</Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              size="lg"
              className="text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground focus-visible:outline-primary-foreground"
            >
              <Link href="/register">Buat akun pemilik</Link>
            </Button>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
