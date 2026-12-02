import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import {
  ArrowRight,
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
import { Reveal } from "@/components/shared/reveal";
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
    <div className="rounded-xl border border-border bg-surface/95 p-4 shadow-md backdrop-blur-sm sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="flex items-center gap-2 font-semibold tracking-tight text-foreground">
          <span
            aria-hidden="true"
            className="flex size-7 items-center justify-center rounded-full bg-peach/25 text-terra-text"
          >
            <Search className="size-3.5" />
          </span>
          Mulai dari lokasi
        </p>
        <p className="text-xs text-muted-foreground sm:text-sm">
          Pilih kecamatan atau masukkan nama kost dan jalan.
        </p>
      </div>

      <form
        action="/search"
        method="get"
        className="mt-4 grid gap-3 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_auto] md:items-end"
      >
        <div>
          <label
            htmlFor="home-q"
            className="text-sm font-medium text-foreground"
          >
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
            className="mt-2"
          />
        </div>

        <div>
          <label
            htmlFor="home-district"
            className="text-sm font-medium text-foreground"
          >
            Kecamatan
          </label>
          <Select
            id="home-district"
            name="district"
            defaultValue=""
            className="mt-2"
          >
            <option value="">Semua kecamatan</option>
            {districts.map((district) => (
              <option key={district.id} value={district.slug}>
                {district.name}
              </option>
            ))}
          </Select>
        </div>

        <Button type="submit" size="lg" className="w-full md:w-auto">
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
      className="rounded-xl border border-border bg-surface/95 p-4 shadow-md backdrop-blur-sm sm:p-5"
    >
      <span className="sr-only">Memuat formulir pencarian</span>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="hidden h-3 w-56 sm:block" />
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_auto] md:items-end">
        <div className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-10 w-full" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-10 w-full" />
        </div>
        <Skeleton className="h-11 w-full md:w-36" />
      </div>
      <Skeleton className="mt-3 h-3 w-64" />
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
    <dl className="grid divide-y divide-border border-y border-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
      {items.map((item, index) => (
        <div
          key={item.label}
          className={
            index === 0
              ? "py-5 sm:px-6 sm:pl-0"
              : index === items.length - 1
                ? "py-5 sm:px-6 sm:pr-0"
                : "py-5 sm:px-6"
          }
        >
          <dt className="font-mono text-xs text-muted-foreground">
            {item.description}
          </dt>
          <dd className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-semibold tracking-tight tabular-nums text-primary">
              {item.value}
            </span>
            <span className="text-sm text-muted-foreground">{item.label}</span>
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
      className="grid divide-y divide-border border-y border-border sm:grid-cols-3 sm:divide-x sm:divide-y-0"
    >
      <span className="sr-only">Memuat ringkasan katalog</span>
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="py-5 sm:px-6">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="mt-3 h-8 w-24" />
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
            className="text-sm font-medium text-terra-text underline underline-offset-4"
          >
            Jelajahi per kecamatan
          </Link>
        }
      />
    );
  }

  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {properties.map((property, index) => (
        <li key={property.id} className="h-full">
          <Reveal delay={Math.min(index, 5) * 70} className="h-full">
            <PropertyCard property={property} />
          </Reveal>
        </li>
      ))}
    </ul>
  );
}

function FeaturedSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
    >
      <span className="sr-only">Memuat kost terbaru</span>
      {Array.from({ length: 3 }).map((_, index) => (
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
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {districts.map((district, index) => {
        const count = counts.get(district.id) ?? 0;

        return (
          <li key={district.id}>
            <Reveal delay={Math.min(index, 8) * 35}>
              <Link
                href={`/search?district=${district.slug}`}
                className="group flex min-h-16 items-center gap-3 rounded-md border border-border bg-surface px-4 py-3 transition-all duration-200 ease-soft hover:-translate-y-0.5 hover:border-border-strong hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <MapPin
                  className="size-4 shrink-0 text-muted-foreground transition-colors duration-200 group-hover:text-terra-text"
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                  {district.name}
                </span>
                <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
                  {count > 0 ? `${count} kost` : "Belum ada"}
                </span>
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 shrink-0 -translate-x-1 text-terra-text opacity-0 transition-all duration-200 ease-soft group-hover:translate-x-0 group-hover:opacity-100"
                />
              </Link>
            </Reveal>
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
      className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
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

      {/*
        Hero (design.md §7.1). The page opens on warm wall, not a blue slab:
        blue carries the headline and the CTA, terracotta and peach stay as
        accents, and the arch frames a quiet roof motif as the focal point.
        The headline block enters in sequence; the arch is wiped up behind its
        own mask. Both collapse to a static state under reduced motion.
      */}
      <section className="relative isolate overflow-hidden">
        <div
          aria-hidden="true"
          className="arch pointer-events-none absolute -top-32 right-[-8%] -z-10 hidden h-[38rem] w-[30rem] border border-border bg-paper/70 lg:block"
        />

        <div className="mx-auto grid w-full max-w-page gap-12 px-4 pt-10 pb-12 sm:px-6 sm:pt-14 lg:grid-cols-[1.12fr_0.88fr] lg:items-center lg:gap-14 lg:pt-16 lg:pb-16">
          <div className="hero-stagger max-w-2xl">
            <p className="flex items-center gap-2.5 font-mono text-xs text-terra-text">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-terra"
              />
              Katalog kost · {SITE.city}, {SITE.region}
            </p>

            <h1 className="type-display mt-5 text-primary">
              Cari kost di Padang tanpa menebak-nebak.
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">
              Lihat lokasi, harga kamar, fasilitas, dan aturan kost sebelum
              Anda datang. Semua listing berasal dari pemilik yang mendaftar di
              KostKU.
            </p>

            <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:items-center">
              <Button asChild size="lg" className="group">
                <Link href="/search">
                  Cari kost sekarang
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 transition-transform duration-200 ease-soft group-hover:translate-x-0.5"
                  />
                </Link>
              </Button>
              <Button asChild variant="ghost" size="lg">
                <Link href="/cara-kerja">Baca cara kerja</Link>
              </Button>
            </div>

            <p className="mt-6 font-mono text-xs text-muted-foreground">
              Data properti berasal dari pemilik yang mendaftar di KostKU.
            </p>
          </div>

          {/* Decorative arch composition — hidden from assistive tech. Hidden on
              phones so the search entry point stays close to the headline. */}
          <div
            aria-hidden="true"
            className="hero-visual relative mx-auto hidden w-full max-w-sm sm:block lg:mx-0 lg:justify-self-end"
          >
            <div className="arch absolute inset-0 translate-x-3 -translate-y-3 border border-border bg-wall/60" />
            <div className="arch relative overflow-hidden border border-border bg-paper">
              <div className="hero-curtain relative aspect-[4/5] w-full">
                <div className="absolute top-[16%] left-1/2 size-28 -translate-x-1/2 rounded-full bg-peach/40 sm:size-32" />
                <div className="absolute inset-x-10 top-[48%] h-px bg-terra/40" />
                <RoofMotif className="absolute inset-x-0 bottom-0 h-1/2 w-full text-primary/25" />
                <p className="absolute inset-x-0 bottom-6 text-center font-mono text-[0.6875rem] tracking-[0.08em] text-muted-foreground">
                  {SITE.city} · {SITE.region}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Search entry point, kept inside the hero as one editorial block. */}
        <div className="mx-auto w-full max-w-page px-4 pb-2 sm:px-6">
          <Suspense fallback={<HeroSearchSkeleton />}>
            <HeroSearch />
          </Suspense>
        </div>
      </section>

      <div className="mt-8 sm:mt-10">
        <Suspense fallback={<StatsSkeleton />}>
          <HomeStats />
        </Suspense>
      </div>

      <section aria-labelledby="kost-terbaru" className="mt-20 sm:mt-28">
        <Reveal className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div>
            <p className="font-mono text-xs text-terra-text">Pilihan terbaru</p>
            <h2 id="kost-terbaru" className="type-section mt-2 text-primary">
              Kost yang baru dipublikasikan
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Listing terbaru dari pemilik di Kota Padang.
            </p>
          </div>
          <Link
            href="/search"
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-terra-text transition-colors hover:text-terra"
          >
            Lihat semua kost
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform duration-200 ease-soft group-hover:translate-x-0.5"
            />
          </Link>
        </Reveal>

        <div className="mt-6">
          <Suspense fallback={<FeaturedSkeleton />}>
            <FeaturedProperties />
          </Suspense>
        </div>
      </section>

      <section
        id="kecamatan"
        aria-labelledby="kecamatan-title"
        className="mt-20 border-t border-border pt-12 sm:mt-28"
      >
        <Reveal>
          <h2 id="kecamatan-title" className="type-section text-primary">
            Jelajahi per kecamatan
          </h2>
          <p className="mt-2 mb-6 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Pilih kecamatan untuk melihat kost yang dipublikasikan di wilayah
            tersebut.
          </p>
        </Reveal>
        <Suspense fallback={<DistrictExplorerSkeleton />}>
          <DistrictExplorer />
        </Suspense>
      </section>

      <section
        aria-labelledby="keunggulan"
        className="mt-20 border-t border-border pt-12 sm:mt-28"
      >
        <Reveal>
          <h2 id="keunggulan" className="type-section text-primary">
            Informasi yang membantu sebelum datang
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            KostKU tidak menebak kebutuhan Anda. Kami menampilkan data yang
            dicatat pemilik pada listing.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
          {ADVANTAGES.map((item, index) => (
            <Reveal
              key={item.title}
              delay={index * 90}
              className="border-t border-border pt-6"
            >
              <div className="flex items-start justify-between gap-4">
                <span
                  aria-hidden="true"
                  className="flex size-10 items-center justify-center rounded-full bg-peach/25 text-terra-text"
                >
                  <item.icon className="size-5" />
                </span>
                <span className="font-mono text-xs tabular-nums text-muted-foreground">
                  0{index + 1}
                </span>
              </div>
              <h3 className="mt-4 text-base font-semibold tracking-tight text-foreground">
                {item.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            </Reveal>
          ))}
        </div>
      </section>

      <section aria-labelledby="cara-kerja" className="mt-20 sm:mt-28">
        <Reveal>
          <div className="relative overflow-hidden rounded-xl border border-border bg-paper p-6 sm:p-9">
            <div className="relative grid gap-9 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-12">
              <div>
                <p className="font-mono text-xs text-terra-text">Alur singkat</p>
                <h2 id="cara-kerja" className="type-section mt-2 text-primary">
                  Tiga langkah sebelum memilih
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  Mulai dari lokasi, lalu periksa detail yang paling menentukan.
                </p>
                <Link
                  href="/cara-kerja"
                  className="group mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-terra-text transition-colors hover:text-terra"
                >
                  Panduan lengkap
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 transition-transform duration-200 ease-soft group-hover:translate-x-0.5"
                  />
                </Link>
              </div>
              <StepList steps={HOW_IT_WORKS} />
            </div>
          </div>
        </Reveal>
      </section>

      {/* Closing CTA stays on warm paper. A blue slab here would fight the
          light-first palette; blue remains the action colour instead. */}
      <section aria-labelledby="cta-title" className="mt-20 sm:mt-28">
        <Reveal>
          <div className="relative overflow-hidden rounded-xl border border-border bg-paper px-6 py-12 sm:px-10 sm:py-16">
            <div className="relative flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
              <div className="max-w-xl">
                <p className="font-mono text-xs text-terra-text">Siap mulai?</p>
                <h2 id="cta-title" className="type-section mt-2 text-primary">
                  Mulai dari satu kecamatan.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  Cari kost yang sudah dipublikasikan di sekitar Anda, lalu
                  bandingkan detailnya dengan tenang.
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row md:shrink-0">
                <Button asChild size="lg">
                  <Link href="/search">Cari kost</Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link href="/register">Buat akun pemilik</Link>
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </PublicShell>
  );
}
