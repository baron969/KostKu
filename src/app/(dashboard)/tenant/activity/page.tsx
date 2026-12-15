import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { History } from "lucide-react";

import { requireRole } from "@/server/policies/auth-guard";
import { ROLES } from "@/lib/permissions";
import { PageHeader, PageStack } from "@/components/layouts/dashboard-shell";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { getTenantActivity } from "@/modules/tenant/queries";
import { ActivityList } from "@/modules/tenant/components/activity-list";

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

  return <ActivityList items={items} />;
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
