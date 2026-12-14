import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { CircleAlert, Plus, Users } from "lucide-react";

import { requireRole } from "@/server/policies/auth-guard";
import { ROLES } from "@/lib/permissions";
import { PageHeader, PageStack } from "@/components/layouts/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, EmptyState, Skeleton } from "@/components/ui/feedback";
import { startOfUtcDay } from "@/lib/availability";
import { LEASE_STATUS, formatDate } from "@/modules/owner/lib/format";
import {
  getOwnerTenants,
  getOwnerUnitTree,
  getTenantOptions,
} from "@/modules/owner/queries";
import { TenantLeaseForm } from "@/modules/owner/components/tenant-lease-form";

export const instant = false;

function remainingLabel(status: string, endDate: Date) {
  if (status !== "ACTIVE") return null;
  const days = Math.ceil(
    (endDate.getTime() - startOfUtcDay().getTime()) / 86_400_000,
  );
  if (days > 0) return `Berakhir dalam ${days} hari`;
  if (days === 0) return "Berakhir hari ini";
  return "Melewati tanggal akhir sewa";
}

function TenantsSkeleton() {
  return (
    <div role="status" aria-busy="true" className="space-y-3">
      <span className="sr-only">Memuat daftar penghuni</span>
      {Array.from({ length: 3 }).map((_, index) => (
        <Skeleton key={index} className="h-28 w-full rounded-lg" />
      ))}
    </div>
  );
}

async function TenantsSection({
  ownerId,
  showNew,
}: {
  ownerId: string;
  showNew: boolean;
}) {
  await connection();

  const [leases, tenants, unitTree] = showNew
    ? await Promise.all([
        getOwnerTenants(ownerId),
        getTenantOptions(),
        getOwnerUnitTree(ownerId),
      ])
    : [await getOwnerTenants(ownerId), [], []];

  return (
    <div className="space-y-5">
      {showNew ? (
        <>
          {tenants.length === 0 ? (
            <Alert tone="warning" icon={<CircleAlert strokeWidth={1.5} />}>
              Belum ada akun pencari kost yang terdaftar, sehingga penghuni
              baru tidak dapat dicatat.
            </Alert>
          ) : null}
          <TenantLeaseForm
            mode="create"
            tenants={tenants}
            unitTree={unitTree}
            cancelHref="/owner/tenants"
          />
        </>
      ) : null}

      {leases.length === 0 && !showNew ? (
        <EmptyState
          icon={<Users />}
          title="Belum ada penghuni tercatat"
          description="Catat penghuni yang menempati unit Anda dengan memilih akun pencari kost, unit, dan periode sewanya."
          action={
            <Button asChild>
              <Link href="/owner/tenants?new=1">Catat penghuni</Link>
            </Button>
          }
        />
      ) : leases.length > 0 ? (
        <ul className="space-y-3">
          {leases.map((lease) => {
            const status = LEASE_STATUS[lease.status];
            const remaining = remainingLabel(lease.status, lease.endDate);
            return (
              <li
                key={lease.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-3.5"
              >
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-foreground">
                      {lease.tenant.name}
                    </span>
                    <Badge tone={status.tone} withDot>
                      {status.label}
                    </Badge>
                  </p>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {lease.tenant.email}
                    {lease.tenant.phone ? ` · ${lease.tenant.phone}` : ""}
                  </p>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {lease.propertyName} — {lease.roomName}, Unit{" "}
                    {lease.unitCode} · {formatDate(lease.startDate)} –{" "}
                    {formatDate(lease.endDate)}
                    {remaining ? ` · ${remaining}` : ""}
                  </p>
                </div>
                <Button asChild variant="outline" size="sm">
                  <Link href={`/owner/tenants/${lease.id}`}>Detail</Link>
                </Button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

export default async function OwnerTenantsPage({
  searchParams,
}: PageProps<"/owner/tenants">) {
  const user = await requireRole(ROLES.OWNER);
  const params = await searchParams;

  return (
    <PageStack>
      <PageHeader
        title="Penghuni"
        description="Catatan penghuni yang menempati unit Anda: unit, periode sewa, dan statusnya."
        actions={
          params.new !== "1" ? (
            <Button
              asChild
              leadingIcon={<Plus strokeWidth={1.5} aria-hidden="true" />}
            >
              <Link href="/owner/tenants?new=1">Catat penghuni</Link>
            </Button>
          ) : undefined
        }
      />
      <Suspense fallback={<TenantsSkeleton />}>
        <TenantsSection ownerId={user.id} showNew={params.new === "1"} />
      </Suspense>
    </PageStack>
  );
}
