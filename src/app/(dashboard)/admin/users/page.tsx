import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Search, Users } from "lucide-react";

import { requireRole } from "@/server/policies/auth-guard";
import { ROLES } from "@/lib/permissions";
import { PageHeader, PageStack } from "@/components/layouts/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/cn";
import type { UserRole } from "@/generated/prisma/enums";
import { formatDate } from "@/modules/owner/lib/format";
import { getAdminUsers } from "@/modules/admin/queries";

export const instant = false;

const ROLE_FILTERS: { value: UserRole | ""; label: string }[] = [
  { value: "", label: "Semua role" },
  { value: "TENANT", label: "Penghuni" },
  { value: "OWNER", label: "Pemilik" },
  { value: "ADMIN", label: "Admin" },
];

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

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function UsersSkeleton() {
  return (
    <div role="status" aria-busy="true" className="space-y-3">
      <span className="sr-only">Memuat pengguna</span>
      {Array.from({ length: 4 }).map((_, index) => (
        <Skeleton key={index} className="h-20 w-full rounded-lg" />
      ))}
    </div>
  );
}

async function UsersSection({
  q,
  role,
}: {
  q?: string;
  role?: UserRole;
}) {
  await connection();

  const users = await getAdminUsers({ q, role });

  if (users.length === 0) {
    return (
      <EmptyState
        icon={<Users />}
        title="Tidak ada pengguna yang cocok"
        description="Coba ubah kata kunci atau filter role."
        action={
          <Button asChild variant="outline">
            <Link href="/admin/users">Reset pencarian</Link>
          </Button>
        }
      />
    );
  }

  return (
    <ul className="space-y-3">
      {users.map((user) => (
        <li
          key={user.id}
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-3.5"
        >
          <div className="flex min-w-0 items-center gap-3">
            {user.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.image}
                alt=""
                className="size-11 shrink-0 rounded-full border border-border object-cover"
              />
            ) : (
              <span
                aria-hidden="true"
                className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface-muted text-sm font-semibold text-foreground"
              >
                {initials(user.name)}
              </span>
            )}
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2">
                <span className="font-medium text-foreground">{user.name}</span>
                <Badge tone="neutral">{ROLE_LABEL[user.role] ?? user.role}</Badge>
                <Badge
                  tone={user.status === "ACTIVE" ? "success" : "danger"}
                  withDot
                >
                  {STATUS_LABEL[user.status] ?? user.status}
                </Badge>
              </p>
              <p className="mt-0.5 truncate text-sm text-muted-foreground">
                {user.email}
                {user.phone ? ` · ${user.phone}` : ""} · Terdaftar{" "}
                {formatDate(user.createdAt)}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {user._count.properties} properti · {user._count.bookings}{" "}
                booking · {user._count.favorites} favorit
              </p>
            </div>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href={`/admin/users/${user.id}`}>Detail</Link>
          </Button>
        </li>
      ))}
    </ul>
  );
}

export default async function AdminUsersPage({
  searchParams,
}: PageProps<"/admin/users">) {
  await requireRole(ROLES.ADMIN);
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : undefined;
  const roleValue = typeof params.role === "string" ? params.role : "";
  const role = ROLE_FILTERS.some((filter) => filter.value === roleValue)
    ? (roleValue as UserRole | "")
    : "";

  const chipClass =
    "inline-flex min-h-11 items-center rounded-sm border px-3 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

  return (
    <PageStack>
      <PageHeader
        title="Manajemen Pengguna"
        description="Cari dan periksa akun pemilik, penghuni, dan admin platform."
      />

      <form
        action="/admin/users"
        method="get"
        className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-surface p-4"
      >
        <div className="min-w-52 flex-1">
          <label htmlFor="user-search" className="text-sm font-medium text-foreground">
            Nama atau email
          </label>
          <Input
            id="user-search"
            name="q"
            type="search"
            defaultValue={q ?? ""}
            placeholder="Cari pengguna"
            className="mt-2"
          />
        </div>
        <div className="min-w-44">
          <label htmlFor="user-role" className="text-sm font-medium text-foreground">
            Role
          </label>
          <Select id="user-role" name="role" defaultValue={role} className="mt-2">
            {ROLE_FILTERS.map((filter) => (
              <option key={filter.value || "all"} value={filter.value}>
                {filter.label}
              </option>
            ))}
          </Select>
        </div>
        <Button
          type="submit"
          leadingIcon={<Search strokeWidth={1.5} aria-hidden="true" />}
        >
          Cari
        </Button>
      </form>

      <nav aria-label="Filter role" className="flex flex-wrap gap-2">
        {ROLE_FILTERS.map((filter) => {
          const active = role === filter.value;
          const href = filter.value
            ? `/admin/users?role=${filter.value}${q ? `&q=${encodeURIComponent(q)}` : ""}`
            : q
              ? `/admin/users?q=${encodeURIComponent(q)}`
              : "/admin/users";
          return (
            <Link
              key={filter.value || "all"}
              href={href}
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
      </nav>

      <Suspense fallback={<UsersSkeleton />}>
        <UsersSection q={q} role={role || undefined} />
      </Suspense>
    </PageStack>
  );
}
