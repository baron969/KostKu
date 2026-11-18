import type { ReactNode } from "react";

import { requireRole } from "@/server/policies/auth-guard";
import { DashboardShell, type NavSection } from "@/components/layouts/dashboard-shell";
import { ROLES } from "@/lib/permissions";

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

  return (
    <DashboardShell
      sections={SECTIONS}
      userLabel={user.name}
      roleLabel="Dashboard Penghuni"
    >
      {children}
    </DashboardShell>
  );
}
