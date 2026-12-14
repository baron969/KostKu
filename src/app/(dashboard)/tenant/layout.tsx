import type { ReactNode } from "react";
import { connection } from "next/server";

import { requireRole } from "@/server/policies/auth-guard";
import { DashboardShell, type NavSection } from "@/components/layouts/dashboard-shell";
import { ROLES } from "@/lib/permissions";
import { getUnreadNotificationCount } from "@/modules/notifications/queries";

const SECTIONS: NavSection[] = [
  { title: "Utama", items: [{ href: "/tenant/dashboard", label: "Dashboard" }] },
  {
    title: "Pencarian",
    items: [
      { href: "/search", label: "Cari Kost" },
      { href: "/tenant/favorites", label: "Favorit" },
    ],
  },
  {
    title: "Transaksi",
    items: [
      { href: "/tenant/bookings", label: "Booking" },
      { href: "/tenant/payments", label: "Pembayaran" },
      { href: "/tenant/invoices", label: "Tagihan" },
    ],
  },
  {
    title: "Akun",
    items: [
      { href: "/tenant/reviews", label: "Ulasan" },
      { href: "/tenant/reports", label: "Pengaduan" },
      { href: "/tenant/profile", label: "Profil" },
    ],
  },
];

export const instant = false;

export default async function TenantLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await requireRole(ROLES.TENANT);

  await connection();
  const unreadNotifications = await getUnreadNotificationCount(user.id);
  const sections: NavSection[] = SECTIONS.map((section) =>
    section.title !== "Utama"
      ? section
      : {
          title: section.title,
          items: [
            ...section.items,
            {
              href: "/tenant/notifications",
              label: "Notifikasi",
              badge: unreadNotifications,
            },
          ],
        },
  );

  return (
    <DashboardShell
      sections={sections}
      userLabel={user.name}
      roleLabel="Dashboard Penghuni"
    >
      {children}
    </DashboardShell>
  );
}
