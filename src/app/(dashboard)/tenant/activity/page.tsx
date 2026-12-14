import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { Bookmark, Eye, History, MessageCircle, Search } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { requireRole } from "@/server/policies/auth-guard";
import { ROLES } from "@/lib/permissions";
import { PageHeader, PageStack } from "@/components/layouts/dashboard-shell";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { formatDateTime } from "@/modules/owner/lib/format";
import {
  getTenantActivity,
  type TenantActivityItem,
} from "@/modules/tenant/queries";

const KIND_ICON: Record<TenantActivityItem["kind"], LucideIcon> = {
  view: Eye,
  favorite: Bookmark,
  search: Search,
  contact: MessageCircle,
};

function ActivitySkeleton() {
  return (
    <div role="status" aria-busy="true" className="space-y-3">
      <span className="sr-only">Memuat aktivitas</span>
      {Array.from({ length: 5 }).map((_, index) => (
        <Skeleton key={index} className="h-16 w-full rounded-lg" />
      ))}
    </div>
  );
}

async function ActivitySection({ userId }: { userId: string }) {
  await connection();
  const items = await getTenantActivity(userId);

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<History />}
        title="Belum ada aktivitas"
        description="Kost yang Anda lihat, simpan, cari, atau hubungi pemiliknya akan muncul di lini masa ini."
        action={
          <Button asChild>
            <Link href="/search">Cari kost</Link>
          </Button>
        }
      />
    );
  }

  return (
    <ol className="divide-y divide-border rounded-lg border border-border bg-surface">
      {items.map((item) => {
        const Icon = KIND_ICON[item.kind];
        return (
          <li key={item.id}>
            <Link
              href={item.href}
              className="flex items-center gap-3.5 px-5 py-4 transition-colors duration-150 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
            >
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-muted text-muted-foreground [&_svg]:size-[18px]"
              >
                <Icon strokeWidth={1.5} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-foreground">
                  {item.title}
                </span>
                <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                  {item.detail}
                </span>
              </span>
              <time
                dateTime={item.at.toISOString()}
                className="shrink-0 text-xs text-muted-foreground tabular-nums"
              >
                {formatDateTime(item.at)}
              </time>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

export const instant = false;

export default async function TenantActivityPage() {
  const user = await requireRole(ROLES.TENANT);

  return (
    <PageStack>
      <PageHeader
        title="Riwayat aktivitas"
        description="Kost yang dilihat, disimpan, dicari, dan pemilik yang dihubungi, dalam satu lini masa."
      />

      <Suspense fallback={<ActivitySkeleton />}>
        <ActivitySection userId={user.id} />
      </Suspense>
    </PageStack>
  );
}
