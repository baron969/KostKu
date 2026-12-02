import { Suspense } from "react";
import { connection } from "next/server";
import { Building2, CalendarCheck, DoorOpen, Wallet } from "lucide-react";

import { requireRole } from "@/server/policies/auth-guard";
import { ROLES } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { BLOCKING_BOOKING_STATUSES } from "@/modules/booking/lib/date-overlap";
import { PageHeader, PageStack } from "@/components/layouts/dashboard-shell";
import { StatCard } from "@/components/ui/card";
import { StatGrid, StatGridSkeleton } from "@/components/shared/stat-grid";

async function OwnerStats({ ownerId }: { ownerId: string }) {
  await connection();

  // "Available" means usable right now: an ACTIVE unit with neither an active
  // lease nor a blocking booking covering today. Checking all-time booking
  // history would keep a unit "occupied" long after its lease ended.
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const [properties, units, availableUnits, pendingBookings, pendingPayments] =
    await Promise.all([
      prisma.property.count({ where: { ownerId } }),
      prisma.roomUnit.count({
        where: { room: { property: { ownerId } } },
      }),
      prisma.roomUnit.count({
        where: {
          status: "ACTIVE",
          room: { property: { ownerId } },
          leases: {
            none: {
              status: "ACTIVE",
              startDate: { lte: today },
              endDate: { gt: today },
            },
          },
          bookings: {
            none: {
              status: { in: [...BLOCKING_BOOKING_STATUSES] },
              startDate: { lte: today },
              endDate: { gt: today },
            },
          },
        },
      }),
      prisma.booking.count({
        where: { property: { ownerId }, status: "PENDING" },
      }),
      prisma.payment.count({
        where: {
          status: "PENDING_REVIEW",
          booking: { property: { ownerId } },
        },
      }),
    ]);

  return (
    <StatGrid>
      <StatCard
        label="Total Properti"
        value={properties}
        icon={<Building2 />}
      />
      <StatCard label="Total Kamar" value={units} icon={<DoorOpen />} />
      <StatCard
        label="Kamar Tersedia"
        value={availableUnits}
        hint="Tidak terisi hari ini"
        icon={<DoorOpen />}
      />
      <StatCard
        label="Booking Baru"
        value={pendingBookings}
        hint={pendingBookings > 0 ? "Menunggu persetujuan Anda" : undefined}
        icon={<CalendarCheck />}
      />
      <StatCard
        label="Pembayaran Menunggu"
        value={pendingPayments}
        hint={pendingPayments > 0 ? "Perlu diverifikasi" : undefined}
        icon={<Wallet />}
      />
    </StatGrid>
  );
}

export default async function OwnerDashboardPage() {
  const user = await requireRole(ROLES.OWNER);

  return (
    <PageStack>
      <PageHeader
        title="Ringkasan properti"
        description={`Selamat datang, ${user.name}. Ringkasan properti dan aktivitas booking Anda.`}
      />

      {/* cacheComponents: runtime data must stream inside Suspense. */}
      <Suspense fallback={<StatGridSkeleton count={5} />}>
        <OwnerStats ownerId={user.id} />
      </Suspense>
    </PageStack>
  );
}
