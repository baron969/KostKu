import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Building2, MapPin } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { PropertyAvailability } from "@/modules/public/queries";
import { RoofMotif } from "./roof-motif";

export type PropertyCardData = {
  id: string;
  name: string;
  slug: string;
  address: string;
  boardingType: string;
  district: { name: string };
  images: { imageUrl: string }[];
  facilities: { facility: { name: string } }[];
  rooms: {
    rentalOptions: { durationMonths: number; price: unknown }[];
  }[];
  /** Present on list pages; omitted on contexts that do not compute it. */
  availability?: PropertyAvailability;
};

export const BOARDING_LABEL: Record<string, string> = {
  MALE: "Kost Putra",
  FEMALE: "Kost Putri",
  MIXED: "Kost Campur",
};

function cheapestOption(property: PropertyCardData) {
  const options = property.rooms.flatMap((room) => room.rentalOptions);

  return options.reduce<(typeof options)[number] | null>((cheapest, option) => {
    if (!cheapest) return option;
    return Number(option.price) < Number(cheapest.price) ? option : cheapest;
  }, null);
}

/**
 * PropertyCard.
 *
 * Photo-first, per design.md §6.3: one consistent ratio across a result list so
 * cards can be compared, name/location/price scannable without reading the
 * whole card, and the price never loses its rental period. Only data that
 * actually exists on the listing is rendered — no invented rating or badges.
 */
export function PropertyCard({
  property,
  eager = false,
  favoriteSlot,
}: {
  property: PropertyCardData;
  /** Set on the first card of a results list so the LCP image is not lazy. */
  eager?: boolean;
  /**
   * Optional overlay action (favorite heart) rendered as a sibling of the
   * card link — never inside it — so activating it cannot navigate.
   */
  favoriteSlot?: ReactNode;
}) {
  const cover = property.images[0]?.imageUrl;
  const boardingLabel =
    BOARDING_LABEL[property.boardingType] ?? property.boardingType;
  const cheapest = cheapestOption(property);
  const facilities = property.facilities
    .slice(0, 3)
    .map(({ facility }) => facility.name);
  const remainingFacilities = Math.max(
    property.facilities.length - facilities.length,
    0,
  );

  return (
    <div className="relative h-full">
      <Link
        href={`/kost/${property.slug}`}
        className="group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-surface transition-[border-color,background-color] duration-150 ease-soft hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-muted">
          {cover ? (
            <div className="absolute inset-0">
              <Image
                src={cover}
                alt={`${property.name}, ${boardingLabel} di ${property.district.name}`}
                fill
                loading={eager ? "eager" : undefined}
                fetchPriority={eager ? "high" : undefined}
                sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
                className="object-cover"
                unoptimized={cover.endsWith(".svg")}
              />
            </div>
          ) : (
            <div className="flex h-full items-center justify-center">
              <RoofMotif className="absolute inset-x-0 bottom-0 h-2/3 w-full text-terra/30" />
              <span className="relative flex flex-col items-center gap-1.5 text-muted-foreground">
                <Building2 className="size-[18px]" aria-hidden="true" />
                <span className="text-xs">Foto belum tersedia</span>
              </span>
            </div>
          )}

          <span className="absolute top-3 left-3 rounded-sm bg-surface/95 px-2 py-1 text-xs text-foreground ring-1 ring-border backdrop-blur-sm">
            {boardingLabel}
          </span>

          {property.availability ? (
            <Badge
              tone={
                property.availability.state === "available"
                  ? "success"
                  : property.availability.state === "full"
                    ? "warning"
                    : "neutral"
              }
              withDot={property.availability.state !== "unknown"}
              className="absolute top-3 right-3 shadow-sm"
            >
              {property.availability.state === "available"
                ? property.availability.availableUnits > 1
                  ? `Tersedia · ${property.availability.availableUnits} unit`
                  : "Tersedia"
                : property.availability.state === "full"
                  ? "Penuh"
                  : "Ketersediaan belum dicatat"}
            </Badge>
          ) : null}
        </div>

        <div className="flex flex-1 flex-col p-5">
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="size-4 shrink-0" aria-hidden="true" />
            {property.district.name}
          </p>
          <h3 className="mt-2 text-[0.9375rem] leading-snug font-semibold tracking-tight text-foreground">
            {property.name}
          </h3>
          <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
            {property.address}
          </p>

          {facilities.length > 0 ? (
            <ul className="mt-3.5 flex flex-wrap gap-1.5">
              {facilities.map((facility) => (
                <li key={facility}>
                  <Badge tone="neutral">{facility}</Badge>
                </li>
              ))}
              {remainingFacilities > 0 ? (
                <li>
                  <Badge tone="neutral">+{remainingFacilities}</Badge>
                </li>
              ) : null}
            </ul>
          ) : null}

          <div className="mt-auto flex items-end justify-between gap-3 border-t border-border pt-3.5">
            <div>
              {cheapest ? (
                <>
                  <p className="text-xs text-muted-foreground">Mulai dari</p>
                  <p className="mt-0.5 text-[1.0625rem] font-medium tabular-nums text-foreground">
                    Rp{Number(cheapest.price).toLocaleString("id-ID")}
                    <span className="text-xs font-normal text-muted-foreground">
                      {" "}
                      / {cheapest.durationMonths} bulan
                    </span>
                  </p>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Harga belum tersedia
                </p>
              )}
            </div>
            <span className="shrink-0 text-sm font-medium text-terra-text transition-colors duration-150 group-hover:text-terra-text-hover">
              Lihat detail
            </span>
          </div>
        </div>
      </Link>
      {favoriteSlot}
    </div>
  );
}
