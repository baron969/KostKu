import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Building2, ClipboardList, MapPin, Wallet } from "lucide-react";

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
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-md sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="text-sm font-semibold text-foreground">
          Mulai dari lokasi
        </p>
        <p className="text-xs text-muted-foreground sm:text-sm">
          Pilih kecamatan atau masukkan nama kost dan jalan.
        </p>
      </div>

      <form
        action="/search"
        method="get"
        className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_auto] md:items-end"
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
      className="rounded-2xl border border-border bg-surface p-5 shadow-md sm:p-6"
    >
      <span className="sr-only">Memuat formulir pencarian</span>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="hidden h-3 w-56 sm:block" />
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_auto] md:items-end">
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

/**
 * Editorial arch used when no published listing has a photo yet. It is a line
 * reference to the curved roofs of Padang, not a stand-in for a property.
 */
function HeroFallback() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto hidden w-full max-w-[22rem] sm:block lg:mx-0 lg:justify-self-end"
    >
      <div className="arch absolute inset-0 translate-x-3 -translate-y-3 border border-border bg-wall/60" />
      <div className="arch relative overflow-hidden border border-border bg-paper">
        <div className="hero-curtain relative aspect-[4/5] w-full">
          <div className="absolute top-[14%] left-1/2 size-32 -translate-x-1/2 rounded-full bg-peach/50 sm:size-36" />
          <div className="absolute inset-x-10 top-[46%] h-px bg-terra/50" />
          <RoofMotif className="absolute inset-x-0 bottom-0 h-1/2 w-full text-terra/40" />
          <p className="absolute inset-x-0 bottom-6 text-center text-xs text-muted-foreground">
            {SITE.city}, {SITE.region}
          </p>
        </div>
      </div>
    </div>
  );
}

function HeroShowcaseSkeleton() {
  return (
    <div className="relative mx-auto hidden w-full max-w-[22rem] sm:block lg:mx-0 lg:justify-self-end">
      <div className="arch relative aspect-[4/5] w-full overflow-hidden border border-border bg-paper">
        <span className="sr-only">Memuat listing terbaru</span>
        <div className="absolute inset-x-0 bottom-0 space-y-2 p-5">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-4 w-28" />
        </div>
      </div>
    </div>
  );
}

/**
 * Hero visual: the most recent published listing, shown with its own photo and
 * recorded price. Real content beats a decorative panel, and it gives the hero
 * a single focal point. Falls back to the arch motif when no photo exists.
 */
async function HeroShowcase() {
  await connection();
  const [latest] = await getFeaturedProperties();

  if (!latest) return <HeroFallback />;

  const cover = latest.images[0]?.imageUrl;
  if (!cover) return <HeroFallback />;

  const options = latest.rooms.flatMap((room) => room.rentalOptions);
  const cheapest = options.reduce<(typeof options)[number] | null>(
    (best, option) =>
      !best || Number(option.price) < Number(best.price) ? option : best,
    null,
  );

  return (
    <Link
      href={`/kost/${latest.slug}`}
      className="group relative mx-auto hidden w-full max-w-[22rem] sm:block lg:mx-0 lg:justify-self-end"
    >
      <div
        aria-hidden="true"
        className="arch absolute inset-0 translate-x-3 -translate-y-3 border border-border bg-wall/60"
      />
      <div className="arch relative overflow-hidden border border-border bg-paper">
        <div className="hero-curtain relative aspect-[4/5] w-full">
          <Image
            src={cover}
            alt={`${latest.name} di ${latest.district.name}`}
            fill
            loading="eager"
            fetchPriority="high"
            sizes="(min-width: 1024px) 22rem, 100vw"
            className="object-cover transition-transform duration-500 ease-soft group-hover:scale-[1.03]"
            unoptimized={cover.endsWith(".svg")}
          />
          {/* Scrim: the caption sits on arbitrary property photos, so it needs
              a guaranteed dark band to hold cream text at 4.5:1. */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1d201b]/90 via-[#1d201b]/45 to-transparent p-5 pt-20 text-cream">
            <p className="text-xs text-cream/85">{latest.district.name}</p>
            <p className="mt-1 text-[0.9375rem] leading-snug font-semibold">
              {latest.name}
            </p>
            <p className="mt-1.5 text-sm tabular-nums text-cream/90">
              {cheapest
                ? `Mulai Rp${Number(cheapest.price).toLocaleString("id-ID")} / ${cheapest.durationMonths} bulan`
                : "Harga belum dicatat"}
            </p>
          </div>
        </div>
      </div>
    </Link>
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
              ? "py-6 sm:px-8 sm:pl-0"
              : index === items.length - 1
                ? "py-6 sm:px-8 sm:pr-0"
                : "py-6 sm:px-8"
          }
        >
          <dt className="text-xs text-muted-foreground">{item.description}</dt>
          <dd className="mt-2 flex items-baseline gap-2">
            <span className="text-[1.75rem] leading-none font-medium tabular-nums text-primary sm:text-[2rem]">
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
        <div key={index} className="py-6 sm:px-8">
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
      {properties.map((property) => (
        <li key={property.id} className="h-full">
          <PropertyCard property={property} />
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
    <ul className="grid grid-cols-1 border-t border-border sm:grid-cols-2 sm:gap-x-10">
      {districts.map((district) => {
        const count = counts.get(district.id) ?? 0;

        return (
          <li key={district.id}>
            <Link
              href={`/search?district=${district.slug}`}
              className="group flex min-h-11 items-center gap-3 border-b border-border py-3 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground transition-colors duration-150 group-hover:text-terra-text">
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
      className="grid grid-cols-1 border-t border-border sm:grid-cols-2 sm:gap-x-10"
    >
      <span className="sr-only">Memuat daftar kecamatan</span>
      {Array.from({ length: 9 }).map((_, index) => (
        <div key={index} className="border-b border-border py-3">
          <Skeleton className="h-5 w-40" />
        </div>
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
        Hero. The page opens on the warm wall: Newsreader carries the headline,
        charcoal holds the text, and the arch frames the newest published
        listing as the one focal point. The headline block is the site's single
        orchestrated entrance.
      */}
      <section className="relative isolate overflow-hidden">
        <div className="mx-auto grid w-full max-w-page gap-12 px-4 pt-10 pb-12 sm:px-6 sm:pt-14 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-16 lg:pt-16 lg:pb-16">
          <div className="hero-stagger max-w-2xl">
            <h1 className="type-display text-primary">
              Kost di Padang,
              <span className="block">tanpa menebak.</span>
            </h1>

            <p className="mt-6 max-w-[36rem] text-lg leading-[1.55] text-pretty text-muted-foreground sm:text-xl sm:leading-8">
              Lihat lokasi, harga kamar, fasilitas, dan aturan sebelum datang.
              Semua listing berasal dari pemilik yang mendaftar di KostKU.
            </p>

            <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:items-center">
              <Button asChild size="lg">
                <Link href="/search">Cari kost</Link>
              </Button>
              <Button asChild variant="ghost" size="lg">
                <Link href="/cara-kerja">Cara kerja</Link>
              </Button>
            </div>

            <p className="mt-6 text-xs text-muted-foreground">
              Data properti berasal dari pemilik yang mendaftar di KostKU.
            </p>
          </div>

          {/* Hero visual: the newest published listing. Streamed so the
              headline paints first; hidden on phones so the search entry
              point stays close to the headline. */}
          <Suspense fallback={<HeroShowcaseSkeleton />}>
            <HeroShowcase />
          </Suspense>
        </div>

        {/* Search entry point, kept inside the hero as one editorial block. */}
        <div className="mx-auto w-full max-w-page px-4 pb-2 sm:px-6">
          <Suspense fallback={<HeroSearchSkeleton />}>
            <HeroSearch />
          </Suspense>
        </div>
      </section>

      <div className="mt-10 sm:mt-12">
        <Suspense fallback={<StatsSkeleton />}>
          <HomeStats />
        </Suspense>
      </div>

      <section aria-labelledby="kost-terbaru" className="mt-20 sm:mt-28">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div>
            <h2 id="kost-terbaru" className="type-section text-primary">
              Kost yang baru dipublikasikan
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Listing terbaru dari pemilik di Kota Padang.
            </p>
          </div>
          <Link
            href="/search"
            className="text-sm font-medium text-terra-text transition-colors duration-150 hover:text-terra-text-hover"
          >
            Lihat semua kost
          </Link>
        </div>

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
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 id="kecamatan-title" className="type-section text-primary">
              Jelajahi per kecamatan
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
              Pilih kecamatan untuk melihat kost yang dipublikasikan di wilayah
              tersebut.
            </p>
          </div>
          <Suspense fallback={<DistrictExplorerSkeleton />}>
            <DistrictExplorer />
          </Suspense>
        </div>
      </section>

      <section aria-labelledby="keunggulan" className="mt-20 sm:mt-28">
        <div className="rounded-2xl border border-border bg-paper p-6 sm:p-10">
          <div className="max-w-2xl">
            <h2 id="keunggulan" className="type-section text-primary">
              Informasi yang membantu sebelum datang
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              KostKU tidak menebak kebutuhan Anda. Kami menampilkan data yang
              dicatat pemilik pada listing.
            </p>
          </div>

          <div className="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-2">
            {ADVANTAGES.map((item, index) => (
              <div
                key={item.title}
                className={
                  index === 0
                    ? "border-t border-border pt-6 md:col-span-2 md:flex md:items-start md:gap-6"
                    : "border-t border-border pt-6"
                }
              >
                <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-soft-foreground">
                  <item.icon className="size-5" aria-hidden="true" />
                </span>
                <div className={index === 0 ? "mt-4 md:mt-0" : "mt-4"}>
                  <h3
                    className={
                      index === 0
                        ? "text-lg font-semibold tracking-tight text-foreground"
                        : "text-[0.9375rem] font-semibold text-foreground"
                    }
                  >
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="cara-kerja" className="mt-20 sm:mt-28">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <h2 id="cara-kerja" className="type-section text-primary">
              Tiga langkah sebelum memilih
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
              Mulai dari lokasi, lalu periksa detail yang paling menentukan.
            </p>
            <Link
              href="/cara-kerja"
              className="mt-4 inline-flex text-sm font-medium text-terra-text transition-colors duration-150 hover:text-terra-text-hover"
            >
              Panduan lengkap
            </Link>
          </div>
          <StepList steps={HOW_IT_WORKS} />
        </div>
      </section>

      {/* Closing CTA is the one dark moment on the page: it closes the
          narrative with authority and keeps terracotta for the action. */}
      <section aria-labelledby="cta-title" className="mt-20 sm:mt-28">
        <div className="relative overflow-hidden rounded-2xl bg-rail px-6 py-12 text-rail-foreground sm:px-10 sm:py-16">
          <div
            aria-hidden="true"
            className="arch pointer-events-none absolute -right-16 -bottom-24 hidden h-80 w-64 border border-rail-border bg-rail-raised/40 lg:block"
          />
          <div className="relative max-w-xl">
            <h2 id="cta-title" className="type-section text-rail-foreground">
              Mulai dari satu kecamatan.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-rail-muted sm:text-base">
              Cari kost yang sudah dipublikasikan di sekitar Anda, lalu
              bandingkan detailnya dengan tenang.
            </p>
            <div className="mt-7 flex flex-col gap-2 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/search">Cari kost</Link>
              </Button>
              <Button asChild variant="outline-inverse" size="lg">
                <Link href="/register">Buat akun pemilik</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
