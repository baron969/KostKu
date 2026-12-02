import { Suspense } from "react";
import { connection } from "next/server";
import { Bell, Bookmark, CalendarCheck, ReceiptText } from "lucide-react";

import { requireRole } from "@/server/policies/auth-guard";
import { ROLES } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { PageHeader, PageStack } from "@/components/layouts/dashboard-shell";
import { StatCard } from "@/components/ui/card";
import { StatGrid, StatGridSkeleton } from "@/components/shared/stat-grid";

async function TenantStats({ tenantId }: { tenantId: string }) {
  await connection();

  const [activeBookings, unpaidInvoices, favorites, unreadNotifications] =
    await Promise.all([
      prisma.booking.count({
        where: { tenantId, status: { in: ["APPROVED", "PAYMENT_REVIEW", "CONFIRMED"] } },
      }),
      prisma.invoice.count({
        where: {
          status: { in: ["UNPAID", "OVERDUE"] },
          lease: { tenantId },
        },
      }),
      prisma.favorite.count({ where: { tenantId } }),
      prisma.notification.count({ where: { userId: tenantId, isRead: false } }),
    ]);

  return (
    <StatGrid>
      <StatCard
        label="Booking Aktif"
        value={activeBookings}
        icon={<CalendarCheck />}
      />
      <StatCard
        label="Tagihan Belum Dibayar"
        value={unpaidInvoices}
        hint={unpaidInvoices > 0 ? "Segera selesaikan pembayaran" : undefined}
        icon={<ReceiptText />}
      />
      <StatCard label="Kost Favorit" value={favorites} icon={<Bookmark />} />
      <StatCard
        label="Notifikasi Baru"
        value={unreadNotifications}
        icon={<Bell />}
      />
    </StatGrid>
  );
}

export default async function TenantDashboardPage() {
  const user = await requireRole(ROLES.TENANT);

  return (
    <PageStack>
      <PageHeader
        title="Ringkasan aktivitas"
        description={`Selamat datang, ${user.name}. Ringkasan booking, tagihan, dan notifikasi Anda.`}
      />

      <Suspense fallback={<StatGridSkeleton count={4} />}>
        <TenantStats tenantId={user.id} />
      </Suspense>
    </PageStack>
  );
}
