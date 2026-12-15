import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Flag, Search } from "lucide-react";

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
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/cn";
import type { PropertyStatus } from "@/generated/prisma/enums";
import { formatDateTime } from "@/modules/owner/lib/format";
import { BOARDING_LABEL } from "@/modules/owner/lib/format";
import {
  getAdminProperties,
  getRecentAuditLogs,
} from "@/modules/admin/queries";

export const instant = false;

const STATUS_FILTERS: { value: PropertyStatus | ""; label: string }[] = [
  { value: "", label: "Semua status" },
  { value: "PUBLISHED", label: "Dipublikasikan" },
  { value: "DRAFT", label: "Draft" },
  { value: "ARCHIVED", label: "Diarsipkan" },
];

const STATUS_META: Record<
  PropertyStatus,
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

function MonitoringSkeleton() {
  return (
    <div role="status" aria-busy="true" className="space-y-3">
      <span className="sr-only">Memuat properti</span>
      {Array.from({ length: 4 }).map((_, index) => (
        <Skeleton key={index} className="h-24 w-full rounded-lg" />
      ))}
    </div>
  );
}

function AuditTrail({ logs }: { logs: Awaited<ReturnType<typeof getRecentAuditLogs>> }) {
  if (logs.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Belum ada tindakan admin yang tercatat.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-border">
      {logs.map((log) => {
        const reason = auditReason(log.metadata);
        return (
          <li key={log.id} className="py-2.5">
            <span className="flex flex-wrap items-center gap-1.5 text-sm">
              <span className="font-medium text-foreground">
                {AUDIT_ACTION_LABEL[log.action] ?? log.action}
              </span>
              <Badge tone="neutral">{log.entityType}</Badge>
            </span>
            <span className="mt-0.5 block text-xs text-muted-foreground">
              {log.actor?.name ?? "Sistem"} · {formatDateTime(log.createdAt)}
              {log.ipAddress ? ` · IP ${log.ipAddress}` : ""}
              {reason ? ` · ${reason}` : ""}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

async function MonitoringSection({
  q,
  status,
  reportedOnly,
  ownerId,
}: {
  q?: string;
  status?: PropertyStatus;
  reportedOnly: boolean;
  ownerId?: string;
}) {
  await connection();

  const [properties, auditLogs] = await Promise.all([
    getAdminProperties({ q, status, reportedOnly, ownerId }),
    getRecentAuditLogs(10),
  ]);

  return (
    <div className="space-y-5">
      {properties.length === 0 ? (
        <EmptyState
          icon={<Flag />}
          title="Tidak ada properti yang cocok"
          description="Coba ubah kata kunci, status, atau filter laporan aktif."
          action={
            <Button asChild variant="outline">
              <Link href="/admin/monitoring">Reset pencarian</Link>
            </Button>
          }
        />
      ) : (
        <ul className="space-y-3">
          {properties.map((property) => {
            const statusMeta = STATUS_META[property.status];
            const cover = property.images[0]?.imageUrl;
            return (
              <li
                key={property.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-3.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={cover}
                      alt=""
                      className="h-14 w-20 shrink-0 rounded-md border border-border object-cover"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="flex h-14 w-20 shrink-0 items-center justify-center rounded-md border border-border bg-surface-muted text-xs text-muted-foreground"
                    >
                      Tanpa foto
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-foreground">
                        {property.name}
                      </span>
                      <Badge tone={statusMeta.tone} withDot>
                        {statusMeta.label}
                      </Badge>
                      {property._count.reports > 0 ? (
                        <Badge tone="warning">
                          {property._count.reports} laporan aktif
                        </Badge>
                      ) : null}
                    </p>
                    <p className="mt-0.5 truncate text-sm text-muted-foreground">
                      {property.district.name} ·{" "}
                      {BOARDING_LABEL[property.boardingType] ??
                        property.boardingType}{" "}
                      · Pemilik: {property.owner.name}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {property._count.rooms} tipe kamar · Diperbarui{" "}
                      {formatDateTime(property.updatedAt)}
                    </p>
                  </div>
                </div>
                <Button asChild variant="outline" size="sm">
                  <Link href={`/admin/monitoring/${property.id}`}>Detail</Link>
                </Button>
              </li>
            );
          })}
        </ul>
      )}

      <Card>
        <CardHeader className="px-5 pt-5 pb-3">
          <CardTitle>Audit trail admin</CardTitle>
          <CardDescription>
            Tindakan peninjauan dan moderasi terakhir yang tercatat
            (keputusan laporan, moderasi properti, status akun).
          </CardDescription>
        </CardHeader>
        <CardContent className="px-5 pb-5">
          <AuditTrail logs={auditLogs} />
        </CardContent>
      </Card>
    </div>
  );
}

const chipClass =
  "inline-flex min-h-11 items-center rounded-sm border px-3 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export default async function AdminMonitoringPage({
  searchParams,
}: PageProps<"/admin/monitoring">) {
  await requireRole(ROLES.ADMIN);
  const params = await searchParams;

  const q = typeof params.q === "string" ? params.q : undefined;
  const statusValue = typeof params.status === "string" ? params.status : "";
  const status = STATUS_FILTERS.some((filter) => filter.value === statusValue)
    ? (statusValue as PropertyStatus | "")
    : "";
  const reportedOnly = params.reported === "1";
  const ownerId = typeof params.owner === "string" ? params.owner : undefined;

  const hrefFor = (next: {
    status?: PropertyStatus | "";
    reported?: boolean;
  }) => {
    const search = new URLSearchParams();
    const nextStatus = next.status ?? status;
    const nextReported = next.reported ?? reportedOnly;
    if (nextStatus) search.set("status", nextStatus);
    if (nextReported) search.set("reported", "1");
    if (ownerId) search.set("owner", ownerId);
    if (q) search.set("q", q);
    const query = search.toString();
    return query ? `/admin/monitoring?${query}` : "/admin/monitoring";
  };

  return (
    <PageStack>
      <PageHeader
        title="Monitoring Platform"
        description="Pantau seluruh properti, laporan aktif, dan jejak audit tindakan admin."
      />

      <form
        action="/admin/monitoring"
        method="get"
        className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-surface p-4"
      >
        {status ? <input type="hidden" name="status" value={status} /> : null}
        {reportedOnly ? <input type="hidden" name="reported" value="1" /> : null}
        {ownerId ? <input type="hidden" name="owner" value={ownerId} /> : null}
        <div className="min-w-52 flex-1">
          <label htmlFor="monitoring-search" className="text-sm font-medium text-foreground">
            Nama, alamat, atau kecamatan
          </label>
          <Input
            id="monitoring-search"
            name="q"
            type="search"
            defaultValue={q ?? ""}
            placeholder="Cari properti"
            className="mt-2"
          />
        </div>
        <Button
          type="submit"
          leadingIcon={<Search strokeWidth={1.5} aria-hidden="true" />}
        >
          Cari
        </Button>
      </form>

      <nav aria-label="Filter status properti" className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((filter) => {
          const active = status === filter.value;
          return (
            <Link
              key={filter.value || "all"}
              href={hrefFor({ status: filter.value })}
              aria-current={active ? "page" : undefined}
              className={cn(
                chipClass,
                active
                  ? "border-primary bg-primary font-medium text-primary-foreground"
                  : "border-border bg-surface hover:bg-accent",
              )}
            >
              {filter.label}
            </Link>
          );
        })}
        <Link
          href={hrefFor({ reported: !reportedOnly })}
          aria-current={reportedOnly ? "page" : undefined}
          className={cn(
            chipClass,
            reportedOnly
              ? "border-primary bg-primary font-medium text-primary-foreground"
              : "border-border bg-surface hover:bg-accent",
          )}
        >
          Dengan laporan aktif
        </Link>
        {ownerId ? (
          <Link
            href={
              "/admin/monitoring" +
              `?${new URLSearchParams({
                ...(status ? { status } : {}),
                ...(reportedOnly ? { reported: "1" } : {}),
                ...(q ? { q } : {}),
              }).toString()}`
            }
            className="inline-flex min-h-11 items-center text-sm font-medium text-terra-text underline decoration-terra/40 underline-offset-4 hover:decoration-terra"
          >
            Melihat properti satu pemilik — hapus filter
          </Link>
        ) : null}
      </nav>

      <Suspense fallback={<MonitoringSkeleton />}>
        <MonitoringSection
          q={q}
          status={status || undefined}
          reportedOnly={reportedOnly}
          ownerId={ownerId}
        />
      </Suspense>
    </PageStack>
  );
}
