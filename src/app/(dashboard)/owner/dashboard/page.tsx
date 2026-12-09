import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Building2, CalendarCheck, Plus, Wallet } from "lucide-react";

import { requireRole } from "@/server/policies/auth-guard";
import { ROLES } from "@/lib/permissions";
import { PageHeader, PageStack } from "@/components/layouts/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, StatCard } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { OwnerVisitsChart } from "@/modules/owner/components/owner-visits-chart";
import { getOwnerDashboardData } from "@/modules/owner/queries";
import {
  BOARDING_LABEL,
  PROPERTY_STATUS,
  formatDateTime,
  formatNumber,
  percentage,
} from "@/modules/owner/lib/format";

function StatSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4"
    >
      <span className="sr-only">Memuat ringkasan</span>
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="rounded-lg border border-border bg-surface p-4 sm:p-5"
        >
          <div className="h-4 w-24 animate-pulse rounded-sm bg-surface-muted" />
          <div className="mt-3 h-8 w-12 animate-pulse rounded-sm bg-surface-muted" />
        </div>
      ))}
    </div>
  );
}

async function OwnerOverview({ ownerId }: { ownerId: string }) {
  await connection();

  const data = await getOwnerDashboardData(ownerId);
  const { occupancy } = data;
  const occupancyRate = percentage(
    occupancy.occupiedUnits,
    occupancy.totalUnits,
  );

  const published = data.properties.filter(
    (property) => property.status === "PUBLISHED",
  ).length;
  const draft = data.properties.filter(
    (property) => property.status === "DRAFT",
  ).length;
  const archived = data.properties.filter(
    (property) => property.status === "ARCHIVED",
  ).length;

  return (
    <>
      {data.pendingBookings > 0 || data.pendingPayments > 0 ? (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-lg border border-border bg-surface px-4 py-3">
          <p className="text-sm font-medium text-foreground">Perlu perhatian</p>
          {data.pendingBookings > 0 ? (
            <Link
              href="/owner/bookings"
              className="text-sm text-terra-text underline decoration-terra/40 underline-offset-4 hover:decoration-terra"
            >
              {data.pendingBookings} booking menunggu keputusan
            </Link>
          ) : null}
          {data.pendingPayments > 0 ? (
            <Link
              href="/owner/payments"
              className="text-sm text-terra-text underline decoration-terra/40 underline-offset-4 hover:decoration-terra"
            >
              {data.pendingPayments} pembayaran menunggu verifikasi
            </Link>
          ) : null}
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <StatCard
          label="Total properti"
          value={formatNumber(data.propertyCount)}
          hint={[
            `${published} dipublikasikan`,
            draft > 0 ? `${draft} draft` : null,
            archived > 0 ? `${archived} nonaktif` : null,
          ]
            .filter(Boolean)
            .join(" · ")}
        />
        <StatCard
          label="Total kamar"
          value={formatNumber(occupancy.totalUnits)}
          hint={`Tersebar di ${formatNumber(data.propertyCount)} properti`}
        />
        <StatCard
          label="Kamar terisi"
          value={formatNumber(occupancy.occupiedUnits)}
          hint={`${occupancyRate}% keterisian hari ini`}
        />
        <StatCard
          label="Kamar tersedia"
          value={formatNumber(occupancy.availableUnits)}
          hint="Aktif dan siap disewakan"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3 lg:gap-5">
        <Card className="lg:col-span-2">
          <CardContent className="flex h-full flex-col p-5 sm:p-6">
            <OwnerVisitsChart
              dailyViews={data.dailyViews}
              peakDayKey={data.peakDayKey}
              total30={data.viewsLast30}
              previous30={data.viewsPrevious30}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-5 pt-5 pb-3">
            <h2 className="text-sm font-medium text-foreground">
              Aktivitas terbaru
            </h2>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            {data.activities.length === 0 ? (
              <p className="text-sm leading-relaxed text-muted-foreground">
                Belum ada booking atau pembayaran. Aktivitas akan muncul di sini
                saat calon penghuni mulai menghubungi properti Anda.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {data.activities.map((activity) => (
                  <li key={activity.id} className="flex gap-3 py-3 first:pt-0">
                    <span className="mt-0.5 shrink-0 text-muted-foreground">
                      {activity.kind === "booking" ? (
                        <CalendarCheck
                          className="size-4"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                      ) : (
                        <Wallet
                          className="size-4"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                      )}
                    </span>
                    <div className="min-w-0">
                      <Link
                        href={activity.href}
                        className="text-sm leading-snug font-medium text-foreground hover:text-terra-text"
                      >
                        {activity.title}
                      </Link>
                      <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                        {activity.detail}
                      </p>
                      <p className="mt-1 font-mono text-[0.6875rem] text-muted-foreground">
                        {formatDateTime(activity.at)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex-row items-baseline justify-between gap-4 px-5 pt-5 pb-3">
          <div>
            <h2 className="text-sm font-medium text-foreground">
              Ringkasan properti
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Keterisian dan minat calon penghuni per properti
            </p>
          </div>
          <Link
            href="/owner/properties"
            className="shrink-0 text-sm font-medium text-terra-text underline decoration-terra/40 underline-offset-4 hover:decoration-terra"
          >
            Kelola properti
          </Link>
        </CardHeader>
        <CardContent className="px-5 pb-2">
          {data.properties.length === 0 ? (
            <EmptyState
              icon={<Building2 strokeWidth={1.5} />}
              title="Belum ada properti"
              description="Tambahkan properti pertama Anda agar calon penghuni dapat menemukan kost di KostKU."
              action={
                <Button asChild size="sm">
                  <Link href="/owner/properties/new">Tambah properti</Link>
                </Button>
              }
              className="border-0 bg-transparent py-10"
            />
          ) : (
            <ul className="divide-y divide-border">
              {data.properties.map((property) => {
                const status = PROPERTY_STATUS[property.status];
                const rate = percentage(
                  property.occupancy.occupiedUnits,
                  property.occupancy.totalUnits,
                );

                return (
                  <li
                    key={property.id}
                    className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="relative size-14 shrink-0 overflow-hidden rounded-sm bg-surface-muted">
                        {property.cover ? (
                          <Image
                            src={property.cover}
                            alt=""
                            fill
                            sizes="56px"
                            className="object-cover"
                            unoptimized={property.cover.endsWith(".svg")}
                          />
                        ) : (
                          <span className="flex h-full items-center justify-center text-muted-foreground">
                            <Building2
                              className="size-4"
                              strokeWidth={1.5}
                              aria-hidden="true"
                            />
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <Link
                          href={`/owner/properties/${property.id}/edit`}
                          className="block truncate text-sm font-medium text-foreground hover:text-terra-text"
                        >
                          {property.name}
                        </Link>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {property.districtName} ·{" "}
                          {BOARDING_LABEL[property.boardingType] ??
                            property.boardingType}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 sm:justify-end">
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Keterisian
                        </p>
                        <div className="mt-1 flex items-center gap-2">
                          <span className="h-1.5 w-20 overflow-hidden rounded-full bg-surface-muted">
                            <span
                              className="block h-full rounded-full bg-primary"
                              style={{ width: `${rate}%` }}
                            />
                          </span>
                          <span className="font-mono text-xs tabular-nums text-foreground">
                            {property.occupancy.occupiedUnits}/
                            {property.occupancy.totalUnits}
                          </span>
                        </div>
                      </div>
                      <div className="min-w-16">
                        <p className="text-xs text-muted-foreground">
                          Kunjungan
                        </p>
                        <p className="mt-1 font-mono text-sm tabular-nums text-foreground">
                          {formatNumber(property.viewsLast30)}
                        </p>
                      </div>
                      <Badge tone={status.tone} withDot>
                        {status.label}
                      </Badge>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </>
  );
}

export default async function OwnerDashboardPage() {
  const user = await requireRole(ROLES.OWNER);

  return (
    <PageStack>
      <PageHeader
        title="Ringkasan properti"
        description="Keterisian kamar, kunjungan, dan aktivitas terbaru dari properti Anda."
        actions={
          <Button asChild size="md" leadingIcon={<Plus strokeWidth={1.5} />}>
            <Link href="/owner/properties/new">Tambah properti</Link>
          </Button>
        }
      />

      <Suspense fallback={<StatSkeleton />}>
        <OwnerOverview ownerId={user.id} />
      </Suspense>
    </PageStack>
  );
}
