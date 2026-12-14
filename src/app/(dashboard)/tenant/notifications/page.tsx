import { Suspense } from "react";

import { requireRole } from "@/server/policies/auth-guard";
import { ROLES } from "@/lib/permissions";
import { PageHeader, PageStack } from "@/components/layouts/dashboard-shell";
import {
  NotificationsSection,
  NotificationsSkeleton,
} from "@/modules/notifications/components/notifications-section";

export const instant = false;

export default async function TenantNotificationsPage() {
  const user = await requireRole(ROLES.TENANT);

  return (
    <PageStack>
      <PageHeader
        title="Notifikasi"
        description="Perubahan status kost favorit dan informasi akun Anda."
      />

      <Suspense fallback={<NotificationsSkeleton />}>
        <NotificationsSection userId={user.id} />
      </Suspense>
    </PageStack>
  );
}
