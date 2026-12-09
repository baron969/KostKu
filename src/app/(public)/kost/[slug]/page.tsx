import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { ArrowRight, Building2, Check, MapPin } from "lucide-react";

import { PublicShell } from "@/components/layouts/public-shell";
import { RoofMotif } from "@/components/public/roof-motif";
import { PropertyViewTracker } from "@/components/shared/property-view-tracker";
import { Reveal } from "@/components/shared/reveal";
import { Badge } from "@/components/ui/badge";
import { env } from "@/lib/env";
import { publicPageMetadata } from "@/lib/seo";
import { getSession } from "@/lib/session";
import { SITE } from "@/lib/site";
import { getPropertyBySlug } from "@/modules/public/queries";

// Detail pages block on their slug lookup. This opts the route out of
// instant-navigation validation; Cache Components may still stream the shell,
// so an unknown slug is a soft 404 marked `noindex` rather than a hard 404.
export const instant = false;

const BOARDING_LABEL: Record<string, string> = {
  MALE: "Kost Putra",
  FEMALE: "Kost Putri",
  MIXED: "Kost Campur",
};

function truncate(value: string, length = 155) {
  const normalized = value.replace(/\s+/g, " ").trim();
  if (normalized.length <= length) return normalized;
  return `${normalized.slice(0, length - 1).trimEnd()}…`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);

  if (!property || property.status !== "PUBLISHED") {
    // `generateMetadata` resolves before the response streams, so this is the
    // place that can still turn an unknown slug into a real 404 status.
    notFound();
  }

  // Social platforms do not reliably render SVG previews, so the demo
  // illustrations fall back to the site-wide PNG. Real photo URLs are used.
  const socialImage = property.images.find(
    (image) => !image.imageUrl.endsWith(".svg"),
  );

  return publicPageMetadata({
    title: property.name,
    description: truncate(property.description),
    path: `/kost/${property.slug}`,
    ...(socialImage
      ? {
          image: {
            url: socialImage.imageUrl,
            alt: `${property.name} di ${property.district.name}`,
          },
        }
      : {}),
  });
}

type PropertyDetailData = NonNullable<
  Awaited<ReturnType<typeof getPropertyBySlug>>
>;

/**
 * Cheapest recorded rental option across every room on the listing.
 * Pure derivation of existing data — nothing is inferred or invented.
 */
function cheapestRental(property: PropertyDetailData) {
  const options = property.rooms.flatMap((room) => room.rentalOptions);

  return options.reduce<(typeof options)[number] | null>((cheapest, option) => {
    if (!cheapest) return option;
    return Number(option.price) < Number(cheapest.price) ? option : cheapest;
  }, null);
}

function rupiah(value: unknown) {
  return `Rp${Number(value).toLocaleString("id-ID")}`;
}

/** Section heading shared by every block in the detail column. */
function SectionHeading({ id, children }: { id: string; children: string }) {
  return (
    <h2
      id={id}
      className="text-lg font-semibold tracking-tight text-foreground"
    >
      {children}
    </h2>
  );
}

function PropertyGallery({ property }: { property: PropertyDetailData }) {
  if (property.images.length === 0) {
    return (
      <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-lg border border-border bg-surface-muted">
        <RoofMotif className="absolute inset-x-0 bottom-0 h-2/3 w-full text-primary/15" />
        <span className="relative flex flex-col items-center gap-1.5 text-muted-foreground">
          <Building2 className="size-7" aria-hidden="true" />
          <span className="font-mono text-xs">Foto belum tersedia</span>
        </span>
      </div>
    );
  }

  const [primary, ...rest] = property.images;
  const thumbnails = rest.slice(0, 2);

  // A single photo spans the full width; the split only applies when there are
  // thumbnails to fill the second column (design.md §6.4).
  if (thumbnails.length === 0) {
    return (
      <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-border bg-surface-muted">
        <div className="image-reveal absolute inset-0">
          <Image
            src={primary.imageUrl}
            alt={`${property.name} — foto 1`}
            fill
            priority
            sizes="(min-width: 1024px) 60rem, 100vw"
            className="object-cover transition-transform duration-700 ease-soft hover:scale-[1.03]"
            unoptimized={primary.imageUrl.endsWith(".svg")}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-2 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-border bg-surface-muted sm:aspect-[16/11]">
        <div className="image-reveal absolute inset-0">
          <Image
            src={primary.imageUrl}
            alt={`${property.name} — foto 1`}
            fill
            priority
            sizes="(min-width: 1024px) 44rem, 100vw"
            className="object-cover transition-transform duration-700 ease-soft hover:scale-[1.03]"
            unoptimized={primary.imageUrl.endsWith(".svg")}
          />
        </div>
      </div>

      <ul
        className={`grid gap-2 sm:grid-cols-1 ${
          thumbnails.length === 1 ? "grid-cols-1" : "grid-cols-2"
        }`}
      >
        {thumbnails.map((image, index) => (
          <li
            key={`${image.imageUrl}-${index}`}
            className="relative aspect-[4/3] overflow-hidden rounded-lg border border-border bg-surface-muted"
          >
            <div className="image-reveal absolute inset-0">
              <Image
                src={image.imageUrl}
                alt={`${property.name} — foto ${index + 2}`}
                fill
                sizes="(min-width: 1024px) 20rem, 45vw"
                className="object-cover transition-transform duration-700 ease-soft hover:scale-[1.03]"
                unoptimized={image.imageUrl.endsWith(".svg")}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PropertyDetail({ property }: { property: PropertyDetailData }) {
  const boardingLabel =
    BOARDING_LABEL[property.boardingType] ?? property.boardingType;
  const siteUrl = env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  const cheapest = cheapestRental(property);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    name: property.name,
    description: truncate(property.description, 300),
    url: `${siteUrl}/kost/${property.slug}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: property.address,
      addressLocality: property.district.name,
      addressRegion: SITE.region,
      addressCountry: "ID",
    },
    ...(property.images[0]
      ? {
          image: property.images[0].imageUrl.startsWith("http")
            ? property.images[0].imageUrl
            : `${siteUrl}${property.images[0].imageUrl}`,
        }
      : {}),
  };

  const jsonLdHtml = JSON.stringify(jsonLd).replace(/</g, "\\u003c");

  return (
    <div className="space-y-9">
      {/* Static shape, but the values come from the listing. Escape "<" so a
          property description can never close the script element. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml }}
      />

      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <Link
            href={`/search?district=${property.district.slug}`}
            className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground transition-colors hover:text-terra-text"
          >
            <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
            {property.district.name}
          </Link>
          <Badge tone="primary">{boardingLabel}</Badge>
        </div>
        <h1 className="type-section text-primary">{property.name}</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          {property.address}
        </p>
        {property.owner.name ? (
          <p className="font-mono text-xs text-muted-foreground">
            Dikelola oleh {property.owner.name}
          </p>
        ) : null}
      </header>

      <Reveal delay={80}>
        <PropertyGallery property={property} />
      </Reveal>

      {/* Main information column, plus a summary panel on desktop so price and
          availability stay visible while reading (design.md §7.3). */}
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-12">
        <div className="min-w-0 space-y-9">
          <section aria-labelledby="deskripsi">
            <SectionHeading id="deskripsi">Deskripsi</SectionHeading>
            <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
              {property.description}
            </p>
          </section>

          {property.facilities.length > 0 ? (
            <section aria-labelledby="fasilitas">
              <SectionHeading id="fasilitas">Fasilitas</SectionHeading>
              <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {property.facilities.map(({ facility }) => (
                  <li
                    key={facility.name}
                    className="flex items-center gap-2.5 rounded-md border border-border bg-surface px-3 py-2.5 text-sm"
                  >
                    <Check
                      className="size-4 shrink-0 text-success-foreground"
                      aria-hidden="true"
                    />
                    <span className="min-w-0 leading-snug">{facility.name}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {property.rules.length > 0 ? (
            <section aria-labelledby="aturan">
              <SectionHeading id="aturan">Aturan Kost</SectionHeading>
              <ul className="mt-3 divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
                {property.rules.map((rule) => (
                  <li key={rule.title} className="px-4 py-3.5 text-sm">
                    <p className="font-medium text-foreground">{rule.title}</p>
                    <p className="mt-1 leading-relaxed text-muted-foreground">
                      {rule.description}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section aria-labelledby="kamar">
            <SectionHeading id="kamar">Kamar &amp; Harga</SectionHeading>
            {property.rooms.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                Belum ada kamar yang terdaftar.
              </p>
            ) : (
              <ul className="mt-3 space-y-3">
                {property.rooms.map((room) => (
                  <li
                    key={room.id}
                    className="rounded-lg border border-border bg-surface p-4 sm:p-5"
                  >
                    <p className="font-semibold text-foreground">{room.name}</p>
                    {room.description ? (
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {room.description}
                      </p>
                    ) : null}
                    {room.rentalOptions.length > 0 ? (
                      <dl className="mt-3.5 divide-y divide-border border-t border-border">
                        {room.rentalOptions.map((option) => (
                          <div
                            key={option.durationMonths}
                            className="flex items-start justify-between gap-4 py-2.5 text-sm"
                          >
                            <dt className="font-mono text-xs text-muted-foreground">
                              {option.durationMonths} bulan
                            </dt>
                            <dd className="text-right">
                              <span className="font-medium tabular-nums text-foreground">
                                {rupiah(option.price)}
                              </span>
                              {Number(option.dpAmount) > 0 ? (
                                <span className="mt-0.5 block font-mono text-xs text-muted-foreground">
                                  DP {rupiah(option.dpAmount)}
                                </span>
                              ) : null}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    ) : (
                      <p className="mt-2 text-sm text-muted-foreground">
                        Harga belum tersedia.
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Summary panel. Only recorded values appear here; there is no booking
            or contact CTA because that flow does not exist yet (design.md §7.3). */}
        <aside className="lg:sticky lg:top-24">
          <div className="rounded-lg border border-border bg-paper p-5">
            <p className="font-mono text-xs text-muted-foreground">
              {cheapest ? "Harga mulai dari" : "Harga"}
            </p>
            {cheapest ? (
              <p className="mt-1.5 text-2xl font-semibold tracking-tight tabular-nums text-foreground">
                {rupiah(cheapest.price)}
                <span className="text-sm font-normal text-muted-foreground">
                  {" "}
                  / {cheapest.durationMonths} bulan
                </span>
              </p>
            ) : (
              <p className="mt-1.5 text-sm text-muted-foreground">
                Belum dicatat pemilik
              </p>
            )}

            <dl className="mt-5 space-y-3 border-t border-border pt-4 text-sm">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted-foreground">Tipe kost</dt>
                <dd className="text-right font-medium text-foreground">
                  {boardingLabel}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted-foreground">Kecamatan</dt>
                <dd className="text-right font-medium text-foreground">
                  {property.district.name}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted-foreground">Tipe kamar</dt>
                <dd className="text-right font-medium tabular-nums text-foreground">
                  {property.rooms.length}
                </dd>
              </div>
            </dl>

            <p className="mt-4 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
              Konfirmasikan ketersediaan dan biaya tambahan kepada pemilik
              sebelum menyewa.
            </p>
          </div>

          <Link
            href={`/search?district=${property.district.slug}`}
            className="group mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-terra-text transition-colors hover:text-terra"
          >
            Lihat kost lain di {property.district.name}
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform duration-200 ease-soft group-hover:translate-x-0.5"
            />
          </Link>
        </aside>
      </div>
    </div>
  );
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);

  // Resolve existence before rendering `PublicShell`, and pass the session
  // directly so the shell does not add a Suspense boundary above the page.
  // With Cache Components the shell may already be sent, in which case Next
  // renders the not-found UI as a soft 404 and injects `noindex`.
  if (!property || property.status !== "PUBLISHED") {
    notFound();
  }

  const session = await getSession();

  return (
    <PublicShell session={Boolean(session)}>
      <PropertyViewTracker slug={property.slug} />
      <PropertyDetail property={property} />
    </PublicShell>
  );
}
