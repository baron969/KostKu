import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { Building2, Check, MapPin } from "lucide-react";

import { PublicShell } from "@/components/layouts/public-shell";
import { RoofMotif } from "@/components/public/roof-motif";
import { PropertyViewTracker } from "@/components/shared/property-view-tracker";
import { FavoriteButton } from "@/components/public/favorite-button";
import { ReportButton } from "@/modules/reports/components/report-button";
import { ContactOwnerButton } from "@/components/tenant/contact-owner-button";
import {
  BOARDING_LABEL,
  PropertyCard,
} from "@/components/public/property-card";
import { Badge } from "@/components/ui/badge";
import {
  getAvailabilityState,
  summarizeUnitAvailability,
} from "@/lib/availability";
import { env } from "@/lib/env";
import { ROLES } from "@/lib/permissions";
import { buildWhatsAppMessage, toWhatsAppLink } from "@/lib/whatsapp";
import { publicPageMetadata } from "@/lib/seo";
import { getSession } from "@/lib/session";
import { SITE } from "@/lib/site";
import {
  getPropertyBySlug,
  getSimilarProperties,
} from "@/modules/public/queries";
import { getFavoritePropertyIds } from "@/modules/tenant/queries";

// Detail pages block on their slug lookup. This opts the route out of
// instant-navigation validation; Cache Components may still stream the shell,
// so an unknown slug is a soft 404 marked `noindex` rather than a hard 404.
export const instant = false;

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
      className="text-base font-semibold tracking-tight text-foreground"
    >
      {children}
    </h2>
  );
}

function PropertyGallery({ property }: { property: PropertyDetailData }) {
  if (property.images.length === 0) {
    return (
      <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-lg border border-border bg-surface-muted">
        <RoofMotif className="absolute inset-x-0 bottom-0 h-2/3 w-full text-terra/30" />
        <span className="relative flex flex-col items-center gap-1.5 text-muted-foreground">
          <Building2 className="size-[18px]" aria-hidden="true" />
          <span className="text-xs">Foto belum tersedia</span>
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
        <div className="media-in absolute inset-0">
          <Image
            src={primary.imageUrl}
            alt={`${property.name} — foto 1`}
            fill
            preload
            sizes="(min-width: 1024px) 60rem, 100vw"
            className="object-cover"
            unoptimized={primary.imageUrl.endsWith(".svg")}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-border bg-surface-muted sm:aspect-[16/11]">
        <div className="media-in absolute inset-0">
          <Image
            src={primary.imageUrl}
            alt={`${property.name} — foto 1`}
            fill
            preload
            sizes="(min-width: 1024px) 44rem, 100vw"
            className="object-cover"
            unoptimized={primary.imageUrl.endsWith(".svg")}
          />
        </div>
      </div>

      <ul
        className={`grid gap-3 sm:grid-cols-1 ${
          thumbnails.length === 1 ? "grid-cols-1" : "grid-cols-2"
        }`}
      >
        {thumbnails.map((image, index) => (
          <li
            key={`${image.imageUrl}-${index}`}
            className="relative aspect-[4/3] overflow-hidden rounded-lg border border-border bg-surface-muted"
          >
            <div className="media-in absolute inset-0">
              <Image
                src={image.imageUrl}
                alt={`${property.name} — foto ${index + 2}`}
                fill
                sizes="(min-width: 1024px) 20rem, 45vw"
                className="object-cover"
                unoptimized={image.imageUrl.endsWith(".svg")}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PropertyDetail({
  property,
  canRecordContact,
  initialFavorite,
}: {
  property: PropertyDetailData;
  /** True only for signed-in tenants, whose taps the contacts API records. */
  canRecordContact: boolean;
  /** Current favourite state, only meaningful for signed-in tenants. */
  initialFavorite: boolean;
}) {
  const boardingLabel =
    BOARDING_LABEL[property.boardingType] ?? property.boardingType;
  const availabilitySummary = summarizeUnitAvailability(
    property.rooms.flatMap((room) => room.units),
  );
  const availabilityState = getAvailabilityState(availabilitySummary);
  const siteUrl = env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  const cheapest = cheapestRental(property);
  // The button exists only when the owner allows it and the stored number
  // normalises to a valid Indonesian mobile; otherwise nothing is rendered.
  const whatsappHref = property.owner.showWhatsAppContact
    ? toWhatsAppLink(
        property.owner.phone,
        buildWhatsAppMessage(property.name, property.district.name),
      )
    : null;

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
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-terra-text"
          >
            <MapPin className="size-4 shrink-0" aria-hidden="true" />
            {property.district.name}
          </Link>
          <Badge tone="primary">{boardingLabel}</Badge>
        </div>
        <h1 className="type-section text-primary">{property.name}</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          {property.address}
        </p>
        {property.owner.name ? (
          <p className="text-xs text-muted-foreground">
            Dikelola oleh {property.owner.name}
          </p>
        ) : null}
      </header>

      <PropertyGallery property={property} />

      {/* Main information column, plus a summary panel on desktop so price and
          availability stay visible while reading (design.md §7.3). */}
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-12">
        <div className="min-w-0 space-y-10">
          <section aria-labelledby="deskripsi">
            <SectionHeading id="deskripsi">Deskripsi</SectionHeading>
            <p className="mt-4 text-[0.9375rem] leading-[1.7] whitespace-pre-line text-muted-foreground">
              {property.description}
            </p>
          </section>

          {property.facilities.length > 0 ? (
            <section aria-labelledby="fasilitas">
              <SectionHeading id="fasilitas">Fasilitas</SectionHeading>
              <ul className="mt-4 grid grid-cols-1 gap-x-10 sm:grid-cols-2">
                {property.facilities.map(({ facility }) => (
                  <li
                    key={facility.name}
                    className="flex items-center gap-2.5 border-b border-border py-3 text-sm"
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
              <ul className="mt-4 divide-y divide-border border-y border-border">
                {property.rules.map((rule) => (
                  <li key={rule.title} className="py-4 text-sm">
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
              <p className="mt-4 text-sm text-muted-foreground">
                Belum ada kamar yang terdaftar.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-border border-y border-border">
                {property.rooms.map((room) => (
                  <li key={room.id} className="py-5">
                    <p className="font-medium text-foreground">{room.name}</p>
                    {room.description ? (
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {room.description}
                      </p>
                    ) : null}
                    {room.facilities && room.facilities.length > 0 ? (
                      <ul className="mt-2 flex flex-wrap gap-1.5">
                        {room.facilities.map(({ facility }) => (
                          <li key={facility.name}>
                            <Badge tone="neutral">{facility.name}</Badge>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    {room.rentalOptions.length > 0 ? (
                      <dl className="mt-3 space-y-1.5">
                        {room.rentalOptions.map((option) => (
                          <div
                            key={option.durationMonths}
                            className="flex items-baseline justify-between gap-4 text-sm"
                          >
                            <dt className="text-muted-foreground">
                              {option.durationMonths} bulan
                            </dt>
                            <dd className="text-right">
                              <span className="font-medium tabular-nums text-foreground">
                                {rupiah(option.price)}
                              </span>
                              {Number(option.dpAmount) > 0 ? (
                                <span className="mt-0.5 block text-xs text-muted-foreground">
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

        {/* Summary panel. Only recorded values appear here. There is no booking
            CTA yet because that flow does not exist (design.md §14.3); the
            WhatsApp contact button appears only under the conditions above. */}
        <aside className="lg:sticky lg:top-24">
          <div className="rounded-xl border border-border bg-paper p-5">
            <p className="text-xs text-muted-foreground">
              {cheapest ? "Harga mulai dari" : "Harga"}
            </p>
            {cheapest ? (
              <p className="mt-1.5 text-[1.75rem] leading-none font-medium tracking-tight tabular-nums text-foreground">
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
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted-foreground">Ketersediaan</dt>
                <dd className="text-right font-medium text-foreground">
                  {availabilityState === "available"
                    ? "Tersedia"
                    : availabilityState === "full"
                      ? "Penuh"
                      : "Belum dicatat"}
                  {availabilityState === "available" ? (
                    <span className="block text-xs font-normal text-muted-foreground">
                      {availabilitySummary.availableUnits} dari{" "}
                      {availabilitySummary.totalActiveUnits} unit kosong
                      hari ini
                    </span>
                  ) : availabilityState === "full" ? (
                    <span className="block text-xs font-normal text-muted-foreground">
                      Tidak ada unit kosong hari ini
                    </span>
                  ) : (
                    <span className="block text-xs font-normal text-muted-foreground">
                      Pemilik belum mencatat unit kamar
                    </span>
                  )}
                </dd>
              </div>
            </dl>

            {whatsappHref ? (
              <ContactOwnerButton
                href={whatsappHref}
                propertyId={canRecordContact ? property.id : null}
              >
                Hubungi pemilik lewat WhatsApp
              </ContactOwnerButton>
            ) : null}

            {canRecordContact ? (
              <FavoriteButton
                variant="inline"
                propertyId={property.id}
                initialFavorite={initialFavorite}
              />
            ) : null}

            <ReportButton
              propertyId={property.id}
              propertyName={property.name}
              slug={property.slug}
              isTenant={canRecordContact}
            />

            <p className="mt-4 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
              Konfirmasikan ketersediaan dan biaya tambahan kepada pemilik
              sebelum menyewa.
            </p>
          </div>

          <Link
            href={`/search?district=${property.district.slug}`}
            className="mt-4 inline-flex text-sm font-medium text-terra-text transition-colors duration-150 hover:text-terra-text-hover"
          >
            Lihat kost lain di {property.district.name}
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
  const isTenant = session?.user.role === ROLES.TENANT;
  const similarProperties = await getSimilarProperties({
    id: property.id,
    districtId: property.districtId,
    boardingType: property.boardingType,
  });
  const favoriteIds = isTenant
    ? await getFavoritePropertyIds(session.user.id, [
        property.id,
        ...similarProperties.map((similar) => similar.id),
      ])
    : new Set<string>();
  const initialFavorite = favoriteIds.has(property.id);

  return (
    <PublicShell session={Boolean(session)}>
      <PropertyViewTracker slug={property.slug} />
      <PropertyDetail
        property={property}
        canRecordContact={isTenant}
        initialFavorite={initialFavorite}
      />
      {similarProperties.length > 0 ? (
        <section aria-labelledby="kost-serupa" className="mt-14">
          <h2
            id="kost-serupa"
            className="text-base font-semibold tracking-tight text-foreground"
          >
            Kost serupa
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Pilihan lain di kecamatan yang sama atau dengan tipe kost yang
            sama.
          </p>
          <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {similarProperties.map((similar) => (
              <li key={similar.id} className="h-full">
                <PropertyCard
                  property={similar}
                  favoriteSlot={
                    isTenant ? (
                      <FavoriteButton
                        propertyId={similar.id}
                        initialFavorite={favoriteIds.has(similar.id)}
                      />
                    ) : undefined
                  }
                />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </PublicShell>
  );
}
