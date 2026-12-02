import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { Building2, Check } from "lucide-react";

import { PublicShell } from "@/components/layouts/public-shell";
import { RoofMotif } from "@/components/public/roof-motif";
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

function PropertyDetail({ property }: { property: PropertyDetailData }) {
  const boardingLabel =
    BOARDING_LABEL[property.boardingType] ?? property.boardingType;
  const siteUrl = env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");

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
    <div className="space-y-8">
      {/* Static shape, but the values come from the listing. Escape "<" so a
          property description can never close the script element. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml }}
      />

      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <Link
            href={`/search?district=${property.district.slug}`}
            className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
          >
            {property.district.name}
          </Link>
          <span aria-hidden="true">·</span>
          <Badge tone="primary">{boardingLabel}</Badge>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-balance text-foreground sm:text-3xl">
          {property.name}
        </h1>
        <p className="text-sm text-muted-foreground">{property.address}</p>
        {property.owner.name ? (
          <p className="text-xs text-muted-foreground">
            Dikelola oleh {property.owner.name}
          </p>
        ) : null}
      </header>

      {property.images.length > 0 ? (
        <div className="grid gap-2 sm:grid-cols-2">
          {property.images.map((image, index) => {
            const featured = index === 0 && property.images.length !== 2;

            return (
              <div
                key={`${image.imageUrl}-${index}`}
                className={
                  featured
                    ? "relative aspect-[16/10] overflow-hidden rounded-lg border border-border bg-surface-muted sm:col-span-2"
                    : "relative aspect-[4/3] overflow-hidden rounded-lg border border-border bg-surface-muted"
                }
              >
                <Image
                  src={image.imageUrl}
                  alt={`${property.name} — foto ${index + 1}`}
                  fill
                  priority={index === 0}
                  sizes={
                    featured
                      ? "(min-width: 768px) 48rem, 100vw"
                      : "(min-width: 768px) 24rem, 100vw"
                  }
                  className="object-cover"
                  unoptimized={image.imageUrl.endsWith(".svg")}
                />
              </div>
            );
          })}
        </div>
      ) : (
        <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-lg border border-border bg-primary-soft">
          <RoofMotif className="absolute inset-x-0 bottom-0 h-2/3 w-full text-primary/15" />
          <span className="relative flex flex-col items-center gap-1 text-primary-soft-foreground/70">
            <Building2 className="size-7" aria-hidden="true" />
            <span className="text-sm">Foto belum tersedia</span>
          </span>
        </div>
      )}

      <section aria-labelledby="deskripsi">
        <h2
          id="deskripsi"
          className="mb-2 text-lg font-semibold tracking-tight text-foreground"
        >
          Deskripsi
        </h2>
        <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
          {property.description}
        </p>
      </section>

      {property.facilities.length > 0 ? (
        <section aria-labelledby="fasilitas">
          <h2
            id="fasilitas"
            className="mb-3 text-lg font-semibold tracking-tight text-foreground"
          >
            Fasilitas
          </h2>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {property.facilities.map(({ facility }) => (
              <li
                key={facility.name}
                className="flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 text-sm"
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
          <h2
            id="aturan"
            className="mb-3 text-lg font-semibold tracking-tight text-foreground"
          >
            Aturan Kost
          </h2>
          <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
            {property.rules.map((rule) => (
              <li key={rule.title} className="px-4 py-3 text-sm">
                <p className="font-medium text-foreground">{rule.title}</p>
                <p className="mt-0.5 text-muted-foreground">
                  {rule.description}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="kamar">
        <h2
          id="kamar"
          className="mb-3 text-lg font-semibold tracking-tight text-foreground"
        >
          Kamar &amp; Harga
        </h2>
        {property.rooms.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Belum ada kamar yang terdaftar.
          </p>
        ) : (
          <ul className="space-y-3">
            {property.rooms.map((room) => (
              <li
                key={room.id}
                className="rounded-lg border border-border bg-surface p-4"
              >
                <p className="font-semibold text-foreground">{room.name}</p>
                {room.description ? (
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {room.description}
                  </p>
                ) : null}
                {room.rentalOptions.length > 0 ? (
                  <dl className="mt-3 divide-y divide-border border-t border-border">
                    {room.rentalOptions.map((option) => (
                      <div
                        key={option.durationMonths}
                        className="flex items-start justify-between gap-3 py-2 text-sm"
                      >
                        <dt className="text-muted-foreground">
                          {option.durationMonths} bulan
                        </dt>
                        <dd className="text-right">
                          <span className="font-medium tabular-nums text-foreground">
                            Rp{Number(option.price).toLocaleString("id-ID")}
                          </span>
                          {Number(option.dpAmount) > 0 ? (
                            <span className="block text-xs text-muted-foreground">
                              DP Rp
                              {Number(option.dpAmount).toLocaleString("id-ID")}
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

      <div className="border-t border-border pt-6">
        <Link
          href={`/search?district=${property.district.slug}`}
          className="text-sm font-medium text-primary underline underline-offset-4"
        >
          Lihat kost lain di {property.district.name}
        </Link>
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
    <PublicShell width="prose" session={Boolean(session)}>
      <PropertyDetail property={property} />
    </PublicShell>
  );
}
