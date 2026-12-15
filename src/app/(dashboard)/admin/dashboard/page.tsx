import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import {
  Archive,
  Building2,
  CalendarCheck,
  DoorOpen,
  Flag,
  ShieldCheck,
  Users,
} from "lucide-react";

import { requireRole } from "@/server/policies/auth-guard";
import { ROLES } from "@/lib/permissions";
import { PageHeader, PageStack } from "@/components/layouts/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  StatCard,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/feedback";
import { StatGrid, StatGridSkeleton } from "@/components/shared/stat-grid";
import { formatDateTime } from "@/modules/owner/lib/format";
import {
  getAdminOpenReports,
  getAdminOverviewStats,
  getRecentAuditLogs,
} from "@/modules/admin/queries";
import { getReportCategoryLabel } from "@/modules/reports/lib/report-options";

export const instant = false;

async function AdminStats() {
  await connection();

  const stats = await getAdminOverviewStats();

  return (
    <StatGrid>
      <StatCard label="Total Pengguna" value={stats.totalUsers} icon={<Users />} />
      <StatCard label="Pemilik Kost" value={stats.owners} icon={<Users />} />
      <StatCard label="Penghuni" value={stats.tenants} icon={<Users />} />
      <StatCard label="Total Properti" value={stats.properties} icon={<Building2 />} />
      <StatCard label="Properti Aktif" value={stats.publishedProperties} icon={<Building2 />} />
      <StatCard label="Properti Nonaktif" value={stats.nonActiveProperties} icon={<Archive />} />
      <StatCard label="Total Kamar" value={stats.rooms} icon={<DoorOpen />} />
      <StatCard label="Total Booking" value={stats.bookings} icon={<CalendarCheck />} />
      <StatCard
        label="Laporan Pending"
        value={stats.openReports}
        icon={<Flag />}
        hint={stats.openReports > 0 ? "Menunggu tinjauan peninjau" : "Tidak ada antrean"}
        href={stats.openReports > 0 ? "/admin/reports?status=OPEN" : "/admin/reports"}
      />
    </StatGrid>
  );
}

const AUDIT_ACTION_LABEL: Record<string, string> = {
  "report.status_changed": "Keputusan laporan",
  "property.archived": "Properti diarsipkan",
  "property.restored": "Properti dikembalikan",
  "user.suspended": "Akun dinonaktifkan",
  "user.reactivated": "Akun diaktifkan",
};

const ENTITY_LABEL: Record<string, string> = {
  Report: "Laporan",
  Property: "Properti",
  User: "Pengguna",
};

function auditMetadataReason(metadata: unknown) {
  if (typeof metadata !== "object" || metadata === null) return null;
  const reason = (metadata as { reason?: unknown }).reason;
  return typeof reason === "string" && reason.trim() !== "" ? reason : null;
}

async function AdminWidgets() {
  await connection();

  const [openReports, auditLogs] = await Promise.all([
    getAdminOpenReports(5),
    getRecentAuditLogs(5),
  ]);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card>
        <CardHeader className="px-5 pt-5 pb-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <CardTitle>Menunggu tinjauan</CardTitle>
            <Link
              href="/admin/reports?status=OPEN"
              className="text-sm font-medium text-terra-text underline decoration-terra/40 underline-offset-4 hover:decoration-terra"
            >
              Lihat semua laporan
            </Link>
          </div>
          <CardDescription>
            Laporan terbaru yang masih berstatus Pending.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-5 pb-5">
          {openReports.length > 0 ? (
            <ul className="divide-y divide-border">
              {openReports.map((report) => (
                <li key={report.id}>
                  <Link
                    href={`/admin/reports/${report.id}`}
                    className="block py-2.5 transition-colors hover:text-terra-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="block truncate text-sm font-medium text-foreground">
                      {report.title}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {report.property.name} ·{" "}
                      {getReportCategoryLabel(report.category)} ·{" "}
                      {formatDateTime(report.createdAt)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              Tidak ada laporan yang menunggu.
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="px-5 pt-5 pb-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <CardTitle>Aktivitas admin terbaru</CardTitle>
            <Link
              href="/admin/monitoring"
              className="text-sm font-medium text-terra-text underline decoration-terra/40 underline-offset-4 hover:decoration-terra"
            >
              Buka monitoring
            </Link>
          </div>
          <CardDescription>
            Tindakan peninjauan dan moderasi terakhir yang tercatat.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-5 pb-5">
          {auditLogs.length > 0 ? (
            <ul className="divide-y divide-border">
              {auditLogs.map((log) => {
                const reason = auditMetadataReason(log.metadata);
                return (
                  <li key={log.id} className="py-2.5">
                    <span className="flex flex-wrap items-center gap-1.5 text-sm">
                      <ShieldCheck
                        strokeWidth={1.5}
                        aria-hidden="true"
                        className="size-4 shrink-0 text-muted-foreground"
                      />
                      <span className="font-medium text-foreground">
                        {AUDIT_ACTION_LABEL[log.action] ?? log.action}
                      </span>
                      <Badge tone="neutral">
                        {ENTITY_LABEL[log.entityType] ?? log.entityType}
                      </Badge>
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {log.actor?.name ?? "Sistem"} ·{" "}
                      {formatDateTime(log.createdAt)}
                      {reason ? ` · ${reason}` : ""}
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              Belum ada tindakan admin yang tercatat.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function AdminWidgetsSkeleton() {
  return (
    <div role="status" aria-busy="true" className="grid gap-5 lg:grid-cols-2">
      <span className="sr-only">Memuat antrean dan aktivitas admin</span>
      <Skeleton className="h-64 w-full rounded-lg" />
      <Skeleton className="h-64 w-full rounded-lg" />
    </div>
  );
}

export default async function AdminDashboardPage() {
  const user = await requireRole(ROLES.ADMIN);

  return (
    <PageStack>
      <PageHeader
        title="Monitoring platform"
        description={`Selamat datang, ${user.name}. Statistik operasional KostKU.`}
      />

      <Suspense fallback={<StatGridSkeleton count={9} />}>
        <AdminStats />
      </Suspense>

      <Suspense fallback={<AdminWidgetsSkeleton />}>
        <AdminWidgets />
      </Suspense>
    </PageStack>
  );
}
