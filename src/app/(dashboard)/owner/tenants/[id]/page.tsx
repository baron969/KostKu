import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { CircleCheck, ExternalLink, Pencil } from "lucide-react";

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
import { Alert, Skeleton } from "@/components/ui/feedback";
import { LEASE_STATUS, formatDate } from "@/modules/owner/lib/format";
import {
  getOwnerTenantLease,
  getOwnerUnitTree,
} from "@/modules/owner/queries";
import { TenantLeaseForm } from "@/modules/owner/components/tenant-lease-form";
import { TenantLeaseActions } from "@/modules/owner/components/tenant-row-actions";

export const instant = false;

function DetailSkeleton() {
  return (
    <div role="status" aria-busy="true" className="grid gap-5 lg:grid-cols-3">
      <span className="sr-only">Memuat detail penghuni</span>
      <div className="space-y-5 lg:col-span-2">
        <div className="rounded-lg border border-border bg-surface p-5">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="mt-4 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-2/3" />
        </div>
      </div>
      <div className="rounded-lg border border-border bg-surface p-5">
        <Skeleton className="h-5 w-28" />
        <Skeleton className="mt-4 h-10 w-full" />
      </div>
    </div>
  );
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

async function TenantDetailSection({
  ownerId,
  leaseId,
  editing,
  created,
}: {
  ownerId: string;
  leaseId: string;
  editing: boolean;
  created: boolean;
}) {
  await connection();

  const lease = await getOwnerTenantLease(ownerId, leaseId);
  if (!lease) notFound();

  const unitTree = editing ? await getOwnerUnitTree(ownerId) : [];
  const status = LEASE_STATUS[lease.status];
  const tenant = lease.tenant;
  const property = lease.roomUnit.room.property;

  return (
    <div className="space-y-5">
      {created ? (
        <Alert tone="success" icon={<CircleCheck strokeWidth={1.5} />}>
          Penghuni berhasil dicatat.
        </Alert>
      ) : null}

      {editing ? (
        <TenantLeaseForm
          mode="edit"
          unitTree={unitTree}
          tenantLabel={`${tenant.name} (${tenant.email})`}
          initial={{
            leaseId: lease.id,
            roomUnitId: lease.roomUnit.id,
            startDate: lease.startDate.toISOString().slice(0, 10),
            endDate: lease.endDate.toISOString().slice(0, 10),
          }}
          cancelHref={`/owner/tenants/${lease.id}`}
        />
      ) : null}

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card>
            <CardHeader className="px-5 pt-5 pb-3">
              <CardTitle>Penghuni</CardTitle>
              <CardDescription>
                Akun pencari kost yang tercatat menempati unit ini.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 px-5 pb-5">
              <div className="flex items-center gap-3">
                {tenant.image ? (
                  // Tenant avatars can be external OAuth URLs; a plain img
                  // avoids remote-pattern configuration for this slot.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={tenant.image}
                    alt=""
                    className="size-14 shrink-0 rounded-full border border-border object-cover"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="flex size-14 shrink-0 items-center justify-center rounded-full bg-surface-muted text-base font-semibold text-foreground"
                  >
                    {initials(tenant.name)}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="font-medium text-foreground">{tenant.name}</p>
                  <p className="text-sm text-muted-foreground">{tenant.email}</p>
                </div>
              </div>
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground">Nomor telepon</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {tenant.phone ?? "Belum diisi"}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Terdaftar sejak</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {formatDate(tenant.createdAt)}
                  </dd>
                </div>
                {tenant.profile?.address ? (
                  <div className="sm:col-span-2">
                    <dt className="text-muted-foreground">Alamat profil</dt>
                    <dd className="mt-0.5 font-medium text-foreground">
                      {tenant.profile.address}
                    </dd>
                  </div>
                ) : null}
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="px-5 pt-5 pb-3">
              <CardTitle>Sewa</CardTitle>
              <CardDescription>
                Unit dan periode tinggal yang tercatat untuk penghuni ini.
              </CardDescription>
            </CardHeader>
            <CardContent className="px-5 pb-5">
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground">Properti</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {property.name}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Tipe kamar</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {lease.roomUnit.room.name}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Unit</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {lease.roomUnit.unitCode}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Status</dt>
                  <dd className="mt-1">
                    <Badge tone={status.tone} withDot>
                      {status.label}
                    </Badge>
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Mulai sewa</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {formatDate(lease.startDate)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Akhir sewa</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {formatDate(lease.endDate)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Tagihan tercatat</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {lease._count.invoices} tagihan
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Sumber</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {lease.bookingId ? "Booking platform" : "Dicatat manual pemilik"}
                  </dd>
                </div>
              </dl>
              <div className="mt-4 border-t border-border pt-3">
                <Link
                  href={`/kost/${property.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-terra-text underline decoration-terra/40 underline-offset-4 hover:decoration-terra"
                >
                  Lihat halaman publik properti
                  <ExternalLink
                    className="size-3.5"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-5">
          <Card>
            <CardHeader className="px-5 pt-5 pb-3">
              <CardTitle>Kelola sewa</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 px-5 pb-5">
              {!editing ? (
                <Button
                  asChild
                  variant="outline"
                  className="w-full"
                  leadingIcon={<Pencil strokeWidth={1.5} aria-hidden="true" />}
                >
                  <Link href={`/owner/tenants/${lease.id}?edit=1`}>
                    Ubah unit &amp; periode
                  </Link>
                </Button>
              ) : null}
              <TenantLeaseActions leaseId={lease.id} status={lease.status} />
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}

export default async function OwnerTenantDetailPage({
  params,
  searchParams,
}: PageProps<"/owner/tenants/[id]">) {
  const user = await requireRole(ROLES.OWNER);
  const { id } = await params;
  const query = await searchParams;

  return (
    <PageStack>
      <PageHeader
        title="Detail penghuni"
        description="Rincian penghuni, unit yang ditempati, dan periode sewanya."
      />
      <Suspense fallback={<DetailSkeleton />}>
        <TenantDetailSection
          ownerId={user.id}
          leaseId={id}
          editing={query.edit === "1"}
          created={query.created === "1"}
        />
      </Suspense>
    </PageStack>
  );
}
