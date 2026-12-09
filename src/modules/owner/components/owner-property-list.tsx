import Image from "next/image";
import Link from "next/link";
import { Building2, Eye, Plus } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { PropertyRowActions } from "@/modules/owner/components/property-row-actions";
import {
  BOARDING_LABEL,
  PROPERTY_STATUS,
  formatDate,
  formatNumber,
  percentage,
} from "@/modules/owner/lib/format";
import type { OwnerPropertyListItem } from "@/modules/owner/queries";
import { cn } from "@/lib/cn";

export const PROPERTY_FILTERS = [
  { value: "", label: "Semua" },
  { value: "DRAFT", label: "Draft" },
  { value: "PUBLISHED", label: "Dipublikasikan" },
  { value: "ARCHIVED", label: "Nonaktif" },
] as const;

export function PropertyFilterChips({ active }: { active: string }) {
  return (
    <nav aria-label="Filter status properti" className="flex flex-wrap gap-2">
      {PROPERTY_FILTERS.map((filter) => {
        const isActive = active === filter.value;
        const href = filter.value
          ? `/owner/properties?status=${filter.value}`
          : "/owner/properties";

        return (
          <Link
            key={filter.value || "all"}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "inline-flex h-9 items-center rounded-sm border px-3 text-sm transition-colors duration-150",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-page",
              isActive
                ? "border-primary/25 bg-primary-soft font-medium text-primary-soft-foreground"
                : "border-border text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
          >
            {filter.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function OwnerPropertyList({
  properties,
  filter,
}: {
  properties: OwnerPropertyListItem[];
  filter: string;
}) {
  if (properties.length === 0) {
    const isFiltered = filter !== "";

    return (
      <EmptyState
        icon={<Building2 strokeWidth={1.5} />}
        title={
          isFiltered
            ? "Tidak ada properti pada status ini"
            : "Belum ada properti"
        }
        description={
          isFiltered
            ? "Ubah filter status atau tambahkan properti baru."
            : "Tambahkan properti pertama Anda agar calon penghuni dapat menemukannya di KostKU."
        }
        action={
          <Button asChild size="sm" leadingIcon={<Plus strokeWidth={1.5} />}>
            <Link href="/owner/properties/new">Tambah properti</Link>
          </Button>
        }
      />
    );
  }

  return (
    <ul className="space-y-3">
      {properties.map((property) => {
        const status = PROPERTY_STATUS[property.status];
        const rate = percentage(
          property.occupancy.occupiedUnits,
          property.occupancy.totalUnits,
        );

        return (
          <li key={property.id}>
            <Card>
              <CardContent className="flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex min-w-0 gap-3 sm:gap-4">
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-sm bg-surface-muted sm:size-24">
                    {property.cover ? (
                      <Image
                        src={property.cover}
                        alt=""
                        fill
                        sizes="96px"
                        className="object-cover"
                        unoptimized={property.cover.endsWith(".svg")}
                      />
                    ) : (
                      <span className="flex h-full items-center justify-center text-muted-foreground">
                        <Building2
                          className="size-5"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                      </span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/owner/properties/${property.id}/edit`}
                        className="text-base leading-snug font-medium text-foreground hover:text-terra-text"
                      >
                        {property.name}
                      </Link>
                      <Badge tone={status.tone} withDot>
                        {status.label}
                      </Badge>
                    </div>
                    <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
                      {property.address}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {property.districtName} ·{" "}
                      {BOARDING_LABEL[property.boardingType] ??
                        property.boardingType}
                    </p>
                    <p className="mt-2 font-mono text-[0.6875rem] text-muted-foreground">
                      Diperbarui {formatDate(property.updatedAt)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-t border-border pt-3 lg:justify-end lg:border-0 lg:pt-0">
                  <div>
                    <p className="text-xs text-muted-foreground">Kamar</p>
                    <p className="mt-0.5 text-sm text-foreground tabular-nums">
                      {formatNumber(property.occupancy.availableUnits)} tersedia
                      dari {formatNumber(property.occupancy.totalUnits)}
                    </p>
                    <span className="mt-1.5 block h-1.5 w-28 overflow-hidden rounded-full bg-surface-muted">
                      <span
                        className="block h-full rounded-full bg-primary"
                        style={{ width: `${rate}%` }}
                      />
                    </span>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground">
                      Tipe kamar
                    </p>
                    <p className="mt-0.5 text-sm text-foreground tabular-nums">
                      {formatNumber(property.roomCount)}
                    </p>
                  </div>

                  <div>
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Eye
                        className="size-3.5"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      Kunjungan
                    </p>
                    <p className="mt-0.5 text-sm text-foreground tabular-nums">
                      {formatNumber(property.viewsLast30)}{" "}
                      <span className="text-xs text-muted-foreground">
                        / 30 hari
                      </span>
                    </p>
                  </div>

                  <PropertyRowActions property={property} />
                </div>
              </CardContent>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}

export function OwnerPropertyListSkeleton() {
  return (
    <div role="status" aria-busy="true" className="space-y-3">
      <span className="sr-only">Memuat daftar properti</span>
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="flex gap-4 rounded-lg border border-border bg-surface p-4 sm:p-5"
        >
          <div className="size-20 shrink-0 animate-pulse rounded-sm bg-surface-muted sm:size-24" />
          <div className="flex-1 space-y-2 py-1">
            <div className="h-4 w-48 animate-pulse rounded-sm bg-surface-muted" />
            <div className="h-3 w-64 animate-pulse rounded-sm bg-surface-muted" />
            <div className="h-3 w-32 animate-pulse rounded-sm bg-surface-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}
