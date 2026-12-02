import Image from "next/image";
import Link from "next/link";
import { Building2, MapPin } from "lucide-react";

import { Badge } from "@/components/ui/badge";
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
};

const BOARDING_LABEL: Record<string, string> = {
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

export function PropertyCard({ property }: { property: PropertyCardData }) {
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
    <li className="h-full">
      <Link
        href={`/kost/${property.slug}`}
        className="group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-surface transition-colors hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-primary-soft">
          {cover ? (
            <Image
              src={cover}
              alt={`${property.name}, ${boardingLabel} di ${property.district.name}`}
              fill
              sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              unoptimized={cover.endsWith(".svg")}
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <RoofMotif className="absolute inset-x-0 bottom-0 h-2/3 w-full text-primary/15" />
              <span className="relative flex flex-col items-center gap-1 text-primary-soft-foreground/70">
                <Building2 className="size-6" aria-hidden="true" />
                <span className="text-xs">Foto belum tersedia</span>
              </span>
            </div>
          )}

          <span className="absolute top-3 left-3 rounded-full bg-surface/95 px-2.5 py-1 text-xs font-medium text-foreground shadow-xs ring-1 ring-border backdrop-blur-sm">
            {boardingLabel}
          </span>
        </div>

        <div className="flex flex-1 flex-col p-4 sm:p-5">
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
            {property.district.name}
          </p>
          <h3 className="mt-1 text-base leading-snug font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary">
            {property.name}
          </h3>
          <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
            {property.address}
          </p>

          {facilities.length > 0 ? (
            <ul className="mt-3 flex flex-wrap gap-1.5">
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

          <div className="mt-auto flex items-end justify-between gap-3 border-t border-border pt-3">
            <div>
              {cheapest ? (
                <>
                  <p className="text-xs text-muted-foreground">Mulai dari</p>
                  <p className="text-base font-semibold tabular-nums text-foreground">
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
            <span className="text-sm font-medium text-primary">Lihat detail</span>
          </div>
        </div>
      </Link>
    </li>
  );
}
