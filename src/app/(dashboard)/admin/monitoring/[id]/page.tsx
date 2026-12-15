import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";

import { requireRole } from "@/server/policies/auth-guard";
import { ROLES } from "@/lib/permissions";
import { PageHeader, PageStack } from "@/components/layouts/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/feedback";
import { formatDate, formatDateTime, formatNumber } from "@/modules/owner/lib/format";
import { BOARDING_LABEL } from "@/modules/owner/lib/format";
import {
  getAdminPropertyDetail,
  getRecentAuditLogs,
} from "@/modules/admin/queries";
import { REPORT_STATUS_META } from "@/modules/reports/lib/report-options";
import { PropertyModerationActions } from "@/modules/admin/components/property-moderation-actions";

export const instant = false;

const PROPERTY_STATUS_META: Record<
  string,
  { label: string; tone: "success" | "neutral" | "warning" }
> = {
  PUBLISHED: { label: "Dipublikasikan", tone: "success" },
  DRAFT: { label: "Draft", tone: "neutral" },
  ARCHIVED: { label: "Diarsipkan", tone: "warning" },
};

const AUDIT_ACTION_LABEL: Record<string, string> = {
  "report.status_changed": "Keputusan laporan",
  "property.archived": "Properti diarsipkan",
  "property.restored": "Properti dikembalikan",
  "user.suspended": "Akun dinonaktifkan",
  "user.reactivated": "Akun diaktifkan",
};

function auditReason(metadata: unknown) {
  if (typeof metadata !== "object" || metadata === null) return null;
  const reason = (metadata as { reason?: unknown }).reason;
  return typeof reason === "string" && reason.trim() !== "" ? reason : null;
}

function DetailSkeleton() {
  return (
    <div role="status" aria-busy="true" className="grid gap-5 lg:grid-cols-3">
      <span className="sr-only">Memuat detail properti</span>
      <div className="space-y-5 lg:col-span-2">
        <Skeleton className="aspect-[16/9] w-full rounded-lg" />
        <div className="rounded-lg border border-border bg-surface p-5">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="mt-4 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-2/3" />
        </div>
      </div>
      <div className="rounded-lg border border-border bg-surface p-5">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="mt-4 h-10 w-full" />
      </div>
    </div>
  );
}

async function PropertyDetailSection({ propertyId }: { propertyId: string }) {
  await connection();

  const [property, auditLogs] = await Promise.all([
    getAdminPropertyDetail(propertyId),
    getRecentAuditLogs(10, { entityType: "Property", entityId: propertyId }),
  ]);
  if (!property) notFound();

  const statusMeta =
    PROPERTY_STATUS_META[property.status] ?? {
      label: property.status,
      tone: "neutral" as const,
    };

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <div className="space-y-5 lg:col-span-2">
        <Card>
          <CardHeader className="px-5 pt-5 pb-3">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle>{property.name}</CardTitle>
              <Badge tone={statusMeta.tone} withDot>
                {statusMeta.label}
              </Badge>
            </div>
            <CardDescription>
              {property.district.name} ·{" "}
              {BOARDING_LABEL[property.boardingType] ??
                property.boardingType}{" "}
              · Diperbarui {formatDateTime(property.updatedAt)}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 px-5 pb-5">
            {property.images.length > 0 ? (
              <ul className="grid gap-3 sm:grid-cols-2">
                {property.images.map((image) => (
                  <li key={image.id}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={image.imageUrl}
                      alt={`Foto properti ${property.name}`}
                      className="aspect-[4/3] w-full rounded-md border border-border object-cover"
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                Properti ini belum memiliki foto.
              </p>
            )}

            <div>
              <h3 className="text-sm font-medium text-foreground">Deskripsi</h3>
              <p className="mt-1 text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                {property.description}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-foreground">Alamat</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {property.address}
              </p>
            </div>

            {property.facilities.length > 0 ? (
              <div>
                <h3 className="text-sm font-medium text-foreground">
                  Fasilitas properti
                </h3>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {property.facilities.map(({ facility }) => (
                    <li key={facility.id}>
                      <Badge tone="neutral">{facility.name}</Badge>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {property.rules.some((rule) => rule.isActive) ? (
              <div>
                <h3 className="text-sm font-medium text-foreground">
                  Peraturan kost
                </h3>
                <ul className="mt-2 space-y-1.5">
                  {property.rules
                    .filter((rule) => rule.isActive)
                    .map((rule) => (
                      <li key={rule.id} className="text-sm text-muted-foreground">
                        <span className="font-medium text-foreground">
                          {rule.title}:
                        </span>{" "}
                        {rule.description}
                      </li>
                    ))}
                </ul>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-5 pt-5 pb-3">
            <CardTitle>Kamar dan harga ({property.rooms.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 px-5 pb-5">
            {property.rooms.length > 0 ? (
              property.rooms.map((room) => (
                <div key={room.id} className="rounded-md border border-border p-4">
                  <p className="font-medium text-foreground">{room.name}</p>
                  {room.description ? (
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {room.description}
                    </p>
                  ) : null}
                  {room.facilities.length > 0 ? (
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {room.facilities.map(({ facility }) => (
                        <li key={facility.id}>
                          <Badge tone="neutral">{facility.name}</Badge>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  <p className="mt-2 text-sm text-muted-foreground">
                    {room.units.length} unit ·{" "}
                    {room.units.filter((unit) => unit.status === "ACTIVE").length}{" "}
                    unit aktif
                  </p>
                  {room.rentalOptions.length > 0 ? (
                    <p className="mt-1 text-sm text-foreground">
                      Harga mulai Rp
                      {formatNumber(
                        Math.min(
                          ...room.rentalOptions.map((option) =>
                            Number(option.price),
                          ),
                        ),
                      )}
                    </p>
                  ) : (
                    <p className="mt-1 text-sm text-muted-foreground">
                      Harga belum diatur.
                    </p>
                  )}
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">
                Properti ini belum memiliki tipe kamar.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-5 pt-5 pb-3">
            <CardTitle>Laporan tentang properti ini ({property.reports.length})</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            {property.reports.length > 0 ? (
              <ul className="divide-y divide-border">
                {property.reports.map((report) => {
                  const reportStatus = REPORT_STATUS_META[report.status];
                  return (
                    <li key={report.id}>
                      <Link
                        href={`/admin/reports/${report.id}`}
                        className="flex flex-wrap items-center justify-between gap-2 py-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium text-foreground">
                            {report.title}
                          </span>
                          <span className="block text-xs text-muted-foreground">
                            {report.reporter.name} · {formatDate(report.createdAt)}
                          </span>
                        </span>
                        <Badge tone={reportStatus.tone} withDot>
                          {reportStatus.label}
                        </Badge>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                Belum ada laporan tentang properti ini.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <aside className="space-y-5">
        <Card>
          <CardHeader className="px-5 pt-5 pb-3">
            <CardTitle>Pemilik</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 px-5 pb-5">
            <div className="flex items-center gap-3">
              {property.owner.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={property.owner.image}
                  alt=""
                  className="size-11 shrink-0 rounded-full border border-border object-cover"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface-muted text-sm font-semibold text-foreground"
                >
                  {property.owner.name.trim().charAt(0).toUpperCase() || "?"}
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">
                  {property.owner.name}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {property.owner.email}
                  {property.owner.phone ? ` · ${property.owner.phone}` : ""}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 border-t border-border pt-3">
              <Button asChild variant="outline" size="sm">
                <Link href={`/admin/users/${property.owner.id}`}>
                  Detail pemilik
                </Link>
              </Button>
              <Button asChild variant="ghost" size="sm">
                <Link href={`/kost/${property.slug}`}>
                  <ExternalLink strokeWidth={1.5} aria-hidden="true" />
                  Halaman publik
                </Link>
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Statistik properti: {property._count.favorites} favorit ·{" "}
              {property._count.views} kunjungan tercatat.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-5 pt-5 pb-3">
            <CardTitle>Moderasi</CardTitle>
            <CardDescription>
              Arsipkan hanya mengubah status tayang properti. Informasi,
              harga, foto, dan data penghuni milik pemilik tidak diubah dari
              halaman ini.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            <PropertyModerationActions
              propertyId={property.id}
              propertyName={property.name}
              status={property.status}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-5 pt-5 pb-3">
            <CardTitle>Jejak audit properti ini</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            {auditLogs.length > 0 ? (
              <ul className="divide-y divide-border">
                {auditLogs.map((log) => {
                  const reason = auditReason(log.metadata);
                  return (
                    <li key={log.id} className="py-2.5">
                      <p className="text-sm font-medium text-foreground">
                        {AUDIT_ACTION_LABEL[log.action] ?? log.action}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {log.actor?.name ?? "Sistem"} ·{" "}
                        {formatDateTime(log.createdAt)}
                        {reason ? ` · ${reason}` : ""}
                      </p>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                Belum ada tindakan moderasi yang tercatat untuk properti ini.
              </p>
            )}
          </CardContent>
        </Card>
      </aside>
    </div>
  );
}

export default async function AdminPropertyDetailPage({
  params,
}: PageProps<"/admin/monitoring/[id]">) {
  await requireRole(ROLES.ADMIN);
  const { id } = await params;

  return (
    <PageStack>
      <PageHeader
        title="Detail properti"
        description="Periksa properti, laporan terkait, dan tindak moderasinya."
      />
      <Suspense fallback={<DetailSkeleton />}>
        <PropertyDetailSection propertyId={id} />
      </Suspense>
    </PageStack>
  );
}
