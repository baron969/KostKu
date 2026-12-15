import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Flag } from "lucide-react";

import { requireRole } from "@/server/policies/auth-guard";
import { ROLES } from "@/lib/permissions";
import { PageHeader, PageStack } from "@/components/layouts/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { cn } from "@/lib/cn";
import type { ReportStatus } from "@/generated/prisma/enums";
import { formatDate } from "@/modules/owner/lib/format";
import { getAdminReports } from "@/modules/reports/queries";
import {
  REPORT_STATUS_META,
  getReportCategoryLabel,
} from "@/modules/reports/lib/report-options";

export const instant = false;

const STATUSES: readonly ReportStatus[] = [
  "OPEN",
  "IN_PROGRESS",
  "RESOLVED",
  "CLOSED",
];

function parseStatus(value: string | undefined): ReportStatus | undefined {
  return STATUSES.find((status) => status === value);
}

function ReportsSkeleton() {
  return (
    <div role="status" aria-busy="true" className="space-y-3">
      <span className="sr-only">Memuat laporan</span>
      {Array.from({ length: 3 }).map((_, index) => (
        <Skeleton key={index} className="h-24 w-full rounded-lg" />
      ))}
    </div>
  );
}

async function AdminReportsSection({ status }: { status?: ReportStatus }) {
  await connection();

  const reports = await getAdminReports(status);

  if (reports.length === 0) {
    return (
      <EmptyState
        icon={<Flag />}
        title="Belum ada laporan"
        description={
          status
            ? "Tidak ada laporan dengan status ini saat ini."
            : "Belum ada laporan masuk dari pengguna."
        }
      />
    );
  }

  return (
    <ul className="space-y-3">
      {reports.map((report) => {
        const statusMeta = REPORT_STATUS_META[report.status];
        return (
          <li
            key={report.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-3.5"
          >
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2">
                <span className="font-medium text-foreground">
                  {report.title}
                </span>
                <Badge tone="neutral">
                  {getReportCategoryLabel(report.category)}
                </Badge>
                <Badge tone={statusMeta.tone} withDot>
                  {statusMeta.label}
                </Badge>
              </p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {report.property.name} · Pelapor: {report.reporter.name} ·{" "}
                {formatDate(report.createdAt)}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {report._count.attachments} bukti · {report._count.messages}{" "}
                pesan
                {report.assignee
                  ? ` · Peninjau: ${report.assignee.name}`
                  : " · Belum ada peninjau"}
              </p>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href={`/admin/reports/${report.id}`}>Detail</Link>
            </Button>
          </li>
        );
      })}
    </ul>
  );
}

const chipClass =
  "inline-flex min-h-11 items-center rounded-sm border px-3 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export default async function AdminReportsPage({
  searchParams,
}: PageProps<"/admin/reports">) {
  await requireRole(ROLES.ADMIN);
  const params = await searchParams;
  const status = parseStatus(
    typeof params.status === "string" ? params.status : undefined,
  );

  return (
    <PageStack>
      <PageHeader
        title="Laporan Pengaduan"
        description="Tinjau laporan pengguna tentang kost dan tetapkan keputusannya."
      />

      <nav aria-label="Filter status laporan" className="flex flex-wrap gap-2">
        <Link
          href="/admin/reports"
          aria-current={!status ? "page" : undefined}
          className={cn(
            chipClass,
            !status
              ? "border-primary bg-primary font-medium text-primary-foreground"
              : "border-border bg-surface hover:bg-accent",
          )}
        >
          Semua
        </Link>
        {STATUSES.map((value) => {
          const active = status === value;
          return (
            <Link
              key={value}
              href={`/admin/reports?status=${value}`}
              aria-current={active ? "page" : undefined}
              className={cn(
                chipClass,
                active
                  ? "border-primary bg-primary font-medium text-primary-foreground"
                  : "border-border bg-surface hover:bg-accent",
              )}
            >
              {REPORT_STATUS_META[value].label}
            </Link>
          );
        })}
      </nav>

      <Suspense fallback={<ReportsSkeleton />}>
        <AdminReportsSection status={status} />
      </Suspense>
    </PageStack>
  );
}
