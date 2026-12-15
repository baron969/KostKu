import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";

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
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/feedback";
import { formatDate, formatDateTime } from "@/modules/owner/lib/format";
import { getAdminReportDetail } from "@/modules/reports/queries";
import {
  REPORT_STATUS_META,
  getReportCategoryLabel,
} from "@/modules/reports/lib/report-options";
import { ReportDecisionForm } from "@/modules/reports/components/report-decision-form";

export const instant = false;

const ROLE_LABEL: Record<string, string> = {
  ADMIN: "Peninjau",
  OWNER: "Pemilik",
  TENANT: "Pelapor",
};

function DetailSkeleton() {
  return (
    <div role="status" aria-busy="true" className="grid gap-5 lg:grid-cols-3">
      <span className="sr-only">Memuat detail laporan</span>
      <div className="space-y-5 lg:col-span-2">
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

async function AdminReportDetailSection({ reportId }: { reportId: string }) {
  await connection();

  const report = await getAdminReportDetail(reportId);
  if (!report) notFound();

  const status = REPORT_STATUS_META[report.status];

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <div className="space-y-5 lg:col-span-2">
        <Card>
          <CardHeader className="px-5 pt-5 pb-3">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle>{report.title}</CardTitle>
              <Badge tone="neutral">
                {getReportCategoryLabel(report.category)}
              </Badge>
              <Badge tone={status.tone} withDot>
                {status.label}
              </Badge>
            </div>
            <CardDescription>
              Dikirim {report.reporter.name} pada{" "}
              {formatDate(report.createdAt)}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 px-5 pb-5">
            <p className="text-sm leading-relaxed whitespace-pre-line text-foreground">
              {report.description}
            </p>
            <dl className="grid gap-3 border-t border-border pt-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground">Pelapor</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {report.reporter.name} ({report.reporter.email})
                  {report.reporter.phone ? ` · ${report.reporter.phone}` : ""}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Properti</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {report.property.name} — {report.property.district.name}{" "}
                  <Badge tone="neutral" className="ml-1">
                    {report.property.status}
                  </Badge>
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Pemilik properti</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {report.property.owner.name} ({report.property.owner.email})
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Peninjau</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {report.assignee
                    ? `${report.assignee.name} (${report.assignee.email})`
                    : "Belum ada"}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Terakhir diubah</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {formatDateTime(report.updatedAt)}
                </dd>
              </div>
            </dl>
            <Link
              href={`/kost/${report.property.slug}`}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-terra-text underline decoration-terra/40 underline-offset-4 hover:decoration-terra"
            >
              Lihat halaman publik properti
              <ExternalLink
                className="size-3.5"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-5 pt-5 pb-3">
            <CardTitle>Bukti lampiran ({report.attachments.length})</CardTitle>
            <CardDescription>
              Hanya peninjau dan pelapor yang dapat membuka berkas ini.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            {report.attachments.length > 0 ? (
              <ul className="grid gap-3 sm:grid-cols-2">
                {report.attachments.map((attachment, index) => (
                  <li key={attachment.id}>
                    <a
                      href={attachment.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="block overflow-hidden rounded-md border border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {/* Evidence is served byte-for-byte by the protected route. */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={attachment.fileUrl}
                        alt={`Bukti laporan nomor ${index + 1}`}
                        className="aspect-[4/3] w-full object-cover"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                Pelapor tidak melampirkan bukti.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-5 pt-5 pb-3">
            <CardTitle>Pesan dan keputusan</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            {report.messages.length > 0 ? (
              <ol className="space-y-3">
                {report.messages.map((message) => (
                  <li
                    key={message.id}
                    className="rounded-md bg-surface-muted px-3.5 py-2.5"
                  >
                    <p className="text-xs font-medium text-foreground">
                      {message.sender.name}
                      <span className="font-normal text-muted-foreground">
                        {" "}
                        · {ROLE_LABEL[message.sender.role] ?? message.sender.role}{" "}
                        · {formatDateTime(message.createdAt)}
                      </span>
                    </p>
                    <p className="mt-1 text-sm leading-relaxed whitespace-pre-line text-foreground">
                      {message.message}
                    </p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-muted-foreground">
                Belum ada pesan atau keputusan yang tercatat.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <aside className="space-y-5">
        <Card>
          <CardHeader className="px-5 pt-5 pb-3">
            <CardTitle>Keputusan peninjauan</CardTitle>
            <CardDescription>
              Status dan catatan Anda menjadi pesan pada laporan dan
              diteruskan kepada pelapor lewat notifikasi. Properti pemilik
              tidak diubah dari sini.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            <ReportDecisionForm
              reportId={report.id}
              currentStatus={report.status}
            />
          </CardContent>
        </Card>
      </aside>
    </div>
  );
}

export default async function AdminReportDetailPage({
  params,
}: PageProps<"/admin/reports/[id]">) {
  await requireRole(ROLES.ADMIN);
  const { id } = await params;

  return (
    <PageStack>
      <PageHeader
        title="Detail laporan"
        description="Periksa laporan, bukti, dan tetapkan keputusan peninjauan."
      />
      <Suspense fallback={<DetailSkeleton />}>
        <AdminReportDetailSection reportId={id} />
      </Suspense>
    </PageStack>
  );
}
