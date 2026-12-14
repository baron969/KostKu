import { connection } from "next/server";
import { Bell } from "lucide-react";

import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { formatDateTime } from "@/modules/owner/lib/format";
import { getUserNotifications } from "@/modules/notifications/queries";
import { NotificationList } from "./notification-list";

export function NotificationsSkeleton() {
  return (
    <div role="status" aria-busy="true" className="space-y-3">
      <span className="sr-only">Memuat notifikasi</span>
      {Array.from({ length: 4 }).map((_, index) => (
        <Skeleton key={index} className="h-20 w-full rounded-lg" />
      ))}
    </div>
  );
}

export async function NotificationsSection({ userId }: { userId: string }) {
  await connection();
  const notifications = await getUserNotifications(userId);

  if (notifications.length === 0) {
    return (
      <EmptyState
        icon={<Bell strokeWidth={1.5} />}
        title="Belum ada notifikasi"
        description="Perubahan status kost favorit, kontak dari pencari, dan informasi akun Anda akan muncul di sini."
      />
    );
  }

  return (
    <NotificationList
      items={notifications.map((notification) => ({
        id: notification.id,
        title: notification.title,
        message: notification.message,
        isRead: notification.isRead,
        createdAtIso: notification.createdAt.toISOString(),
        createdAtLabel: formatDateTime(notification.createdAt),
      }))}
    />
  );
}
