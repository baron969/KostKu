import { Suspense } from "react";
import { connection } from "next/server";
import { Building2, CalendarCheck, DoorOpen, Users } from "lucide-react";

import { requireRole } from "@/server/policies/auth-guard";
import { ROLES } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { PageHeader, PageStack } from "@/components/layouts/dashboard-shell";
import { StatCard } from "@/components/ui/card";
import { StatGrid, StatGridSkeleton } from "@/components/shared/stat-grid";

async function AdminStats() {
  await connection();

  const [owners, tenants, properties, rooms, bookings] = await Promise.all([
    prisma.user.count({ where: { role: "OWNER" } }),
    prisma.user.count({ where: { role: "TENANT" } }),
    prisma.property.count(),
    prisma.roomUnit.count(),
    prisma.booking.count(),
  ]);

  return (
    <StatGrid>
      <StatCard label="Pemilik Kost" value={owners} icon={<Users />} />
      <StatCard label="Penghuni" value={tenants} icon={<Users />} />
      <StatCard label="Total Properti" value={properties} icon={<Building2 />} />
      <StatCard label="Total Kamar" value={rooms} icon={<DoorOpen />} />
      <StatCard label="Total Booking" value={bookings} icon={<CalendarCheck />} />
    </StatGrid>
  );
}

export default async function AdminDashboardPage() {
  const user = await requireRole(ROLES.ADMIN);

  return (
    <PageStack>
      <PageHeader
        title="Monitoring platform"
        description={`Selamat datang, ${user.name}. Statistik operasional KostKU.`}
      />

      <Suspense fallback={<StatGridSkeleton count={5} />}>
        <AdminStats />
      </Suspense>
    </PageStack>
  );
}
