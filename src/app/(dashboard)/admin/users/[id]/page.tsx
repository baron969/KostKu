import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Building2, ShieldAlert } from "lucide-react";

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
import { formatDate, formatDateTime } from "@/modules/owner/lib/format";
import { getAdminUserDetail } from "@/modules/admin/queries";
import { UserStatusActions } from "@/modules/admin/components/user-status-actions";

export const instant = false;

const ROLE_LABEL: Record<string, string> = {
  TENANT: "Penghuni",
  OWNER: "Pemilik",
  ADMIN: "Admin",
};

const STATUS_LABEL: Record<string, string> = {
  ACTIVE: "Aktif",
  SUSPENDED: "Dinonaktifkan",
  INACTIVE: "Nonaktif",
};

const PROPERTY_STATUS_LABEL: Record<string, string> = {
  PUBLISHED: "Dipublikasikan",
  DRAFT: "Draft",
  ARCHIVED: "Diarsipkan",
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function DetailSkeleton() {
  return (
    <div role="status" aria-busy="true" className="grid gap-5 lg:grid-cols-3">
      <span className="sr-only">Memuat detail pengguna</span>
      <div className="rounded-lg border border-border bg-surface p-5 lg:col-span-2">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="mt-4 h-4 w-full" />
        <Skeleton className="mt-2 h-4 w-2/3" />
      </div>
      <div className="rounded-lg border border-border bg-surface p-5">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="mt-4 h-10 w-full" />
      </div>
    </div>
  );
}

async function UserDetailSection({
  adminId,
  userId,
}: {
  adminId: string;
  userId: string;
}) {
  await connection();

  const detail = await getAdminUserDetail(userId);
  if (!detail) notFound();

  const { user, reportsFiled, activities } = detail;
  const canManage = userId !== adminId && user.role !== "ADMIN";

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <div className="space-y-5 lg:col-span-2">
        <Card>
          <CardHeader className="px-5 pt-5 pb-3">
            <CardTitle>Akun</CardTitle>
            <CardDescription>
              Data akun dan profil pengguna ini. Admin tidak dapat melihat
              atau mengubah password pengguna.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 px-5 pb-5">
            <div className="flex items-center gap-3">
              {user.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.image}
                  alt=""
                  className="size-14 shrink-0 rounded-full border border-border object-cover"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="flex size-14 shrink-0 items-center justify-center rounded-full bg-surface-muted text-base font-semibold text-foreground"
                >
                  {initials(user.name)}
                </span>
              )}
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 font-medium text-foreground">
                  {user.name}
                  <Badge tone="neutral">{ROLE_LABEL[user.role] ?? user.role}</Badge>
                  <Badge
                    tone={user.status === "ACTIVE" ? "success" : "danger"}
                    withDot
                  >
                    {STATUS_LABEL[user.status] ?? user.status}
                  </Badge>
                </p>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
            </div>
            <dl className="grid gap-3 border-t border-border pt-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground">Nomor telepon</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {user.phone ?? "Belum diisi"}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Tanggal registrasi</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {formatDate(user.createdAt)}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Verifikasi email</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {user.emailVerified ? "Terverifikasi" : "Belum terverifikasi"}
                </dd>
              </div>
              {user.profile?.address ? (
                <div>
                  <dt className="text-muted-foreground">Alamat profil</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {user.profile.address}
                  </dd>
                </div>
              ) : null}
              {user.profile?.birthDate ? (
                <div>
                  <dt className="text-muted-foreground">Tanggal lahir</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {formatDate(user.profile.birthDate)}
                  </dd>
                </div>
              ) : null}
            </dl>
          </CardContent>
        </Card>

        {user.role === "OWNER" && user.properties.length > 0 ? (
          <Card>
            <CardHeader className="px-5 pt-5 pb-3">
              <CardTitle>Properti miliknya</CardTitle>
            </CardHeader>
            <CardContent className="px-5 pb-5">
              <ul className="divide-y divide-border">
                {user.properties.map((property) => (
                  <li key={property.id}>
                    <Link
                      href={`/admin/monitoring/${property.id}`}
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5 transition-colors hover:text-terra-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-foreground">
                          {property.name}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {property.district.name} · {property._count.rooms}{" "}
                          tipe kamar
                        </span>
                      </span>
                      <Badge
                        tone={
                          property.status === "PUBLISHED"
                            ? "success"
                            : property.status === "ARCHIVED"
                              ? "warning"
                              : "neutral"
                        }
                      >
                        {PROPERTY_STATUS_LABEL[property.status] ??
                          property.status}
                      </Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ) : null}

        <Card>
          <CardHeader className="px-5 pt-5 pb-3">
            <CardTitle>Aktivitas pengguna</CardTitle>
            <CardDescription>
              Aktivitas terakhir yang tercatat dari akun ini.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            {activities.length > 0 ? (
              <ul className="divide-y divide-border">
                {activities.map((activity) => (
                  <li key={activity.id} className="py-2.5">
                    <p className="text-sm font-medium text-foreground">
                      {activity.title}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {activity.detail} · {formatDateTime(activity.at)}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                Belum ada aktivitas yang tercatat untuk pengguna ini.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <aside className="space-y-5">
        <Card>
          <CardHeader className="px-5 pt-5 pb-3">
            <CardTitle>Ringkasan</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-muted-foreground">Properti</dt>
                <dd className="mt-0.5 text-lg font-medium tabular-nums text-foreground">
                  {user._count.properties}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Booking</dt>
                <dd className="mt-0.5 text-lg font-medium tabular-nums text-foreground">
                  {user._count.bookings}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Favorit</dt>
                <dd className="mt-0.5 text-lg font-medium tabular-nums text-foreground">
                  {user._count.favorites}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Laporan diajukan</dt>
                <dd className="mt-0.5 text-lg font-medium tabular-nums text-foreground">
                  {reportsFiled}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Notifikasi</dt>
                <dd className="mt-0.5 text-lg font-medium tabular-nums text-foreground">
                  {user._count.notifications}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-5 pt-5 pb-3">
            <CardTitle>Status akun</CardTitle>
            <CardDescription>
              Ubah status hanya untuk akun penghuni dan pemilik. Akun admin
              lain tidak dapat diubah dari sini.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 px-5 pb-5">
            {canManage ? (
              <UserStatusActions
                userId={user.id}
                name={user.name}
                status={user.status}
              />
            ) : (
              <p className="flex items-start gap-2 text-sm text-muted-foreground">
                <ShieldAlert
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0"
                />
                {userId === adminId
                  ? "Anda melihat akun Anda sendiri; status akun sendiri tidak dapat diubah dari halaman ini."
                  : "Status akun admin lain tidak dapat diubah dari halaman ini."}
              </p>
            )}
            <p className="text-xs leading-relaxed text-muted-foreground">
              Setiap perubahan status wajib beralasan, tercatat di audit log,
              dan memberitahu pengguna terkait lewat notifikasi. Password
              pengguna tidak pernah ditampilkan atau diubah admin.
            </p>
            {user.role === "OWNER" ? (
              <Button asChild variant="ghost" size="sm">
                <Link href={`/admin/monitoring?owner=${user.id}`}>
                  <Building2 strokeWidth={1.5} aria-hidden="true" />
                  Lihat properti pengguna ini
                </Link>
              </Button>
            ) : null}
          </CardContent>
        </Card>
      </aside>
    </div>
  );
}

export default async function AdminUserDetailPage({
  params,
}: PageProps<"/admin/users/[id]">) {
  const user = await requireRole(ROLES.ADMIN);
  const { id } = await params;

  return (
    <PageStack>
      <PageHeader
        title="Detail pengguna"
        description="Periksa akun, ringkasan aktivitas, dan status pengguna ini."
      />
      <Suspense fallback={<DetailSkeleton />}>
        <UserDetailSection adminId={user.id} userId={id} />
      </Suspense>
    </PageStack>
  );
}
