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
import { formatDate } from "@/modules/owner/lib/format";
import { getTenantReports } from "@/modules/reports/queries";
import {
  REPORT_STATUS_META,
  getReportCategoryLabel,
} from "@/modules/reports/lib/report-options";

export const instant = false;

function ReportsSkeleton() {
  return (
    <div role="status" aria-busy="true" className="space-y-3">
      <span className="sr-only">Memuat laporan Anda</span>
      {Array.from({ length: 3 }).map((_, index) => (
        <Skeleton key={index} className="h-28 w-full rounded-lg" />
      ))}
    </div>
  );
}

async function ReportsSection({ userId }: { userId: string }) {
  await connection();

  const reports = await getTenantReports(userId);

  if (reports.length === 0) {
    return (
      <EmptyState
        icon={<Flag />}
        title="Belum ada laporan"
        description="Bila menemukan kost dengan informasi yang tidak sesuai, laporkan dari halaman detail kostnya."
        action={
          <Button asChild>
            <Link href="/search">Cari kost</Link>
          </Button>
        }
      />
    );
  }

  return (
    <ul className="space-y-3">
      {reports.map((report) => {
        const status = REPORT_STATUS_META[report.status];
        return (
          <li
            key={report.id}
            className="rounded-lg border border-border bg-surface px-4 py-3.5"
          >
            <div className="flex flex-wrap items-center gap-2">
              <p className="min-w-0 font-medium text-foreground">
                {report.title}
              </p>
              <Badge tone="neutral">
                {getReportCategoryLabel(report.category)}
              </Badge>
              <Badge tone={status.tone} withDot>
                {status.label}
              </Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              <Link
                href={`/kost/${report.property.slug}`}
                className="font-medium text-terra-text underline decoration-terra/40 underline-offset-4 hover:decoration-terra"
              >
                {report.property.name}
              </Link>{" "}
              · {formatDate(report.createdAt)}
              {report._count.attachments > 0
                ? ` · ${report._count.attachments} bukti terlampir`
                : ""}
            </p>
            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
              {report.description}
            </p>
            {report.latestAdminNote ? (
              <div className="mt-3 rounded-md bg-surface-muted px-3.5 py-2.5">
                <p className="text-xs font-medium text-foreground">
                  Catatan peninjau
                </p>
                <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                  {report.latestAdminNote.message}
                </p>
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

export default async function TenantReportsPage() {
  const user = await requireRole(ROLES.TENANT);

  return (
    <PageStack>
      <PageHeader
        title="Pengaduan"
        description="Laporan yang Anda kirim tentang kost, beserta status dan catatan peninjauannya."
      />
      <Suspense fallback={<ReportsSkeleton />}>
        <ReportsSection userId={user.id} />
      </Suspense>
    </PageStack>
  );
}
