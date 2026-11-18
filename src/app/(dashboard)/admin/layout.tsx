import type { ReactNode } from "react";

import { requireRole } from "@/server/policies/auth-guard";
import { DashboardShell, type NavSection } from "@/components/layouts/dashboard-shell";
import { ROLES } from "@/lib/permissions";

/**
 * Admin is deliberately scoped to monitoring and account management only.
 * No menu for properties, rooms, pricing, bookings or payments (PRD §5.7).
 */
const SECTIONS: NavSection[] = [
  { title: "Utama", items: [{ href: "/admin/dashboard", label: "Dashboard" }] },
  {
    title: "Manajemen",
    items: [{ href: "/admin/users", label: "Pengguna" }],
  },
  {
    title: "Pengawasan",
    items: [
      { href: "/admin/monitoring", label: "Monitoring" },
      { href: "/admin/reports", label: "Laporan" },
      { href: "/admin/settings", label: "Pengaturan" },
    ],
  },
];

export const instant = false;

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await requireRole(ROLES.ADMIN);

  return (
    <DashboardShell
      sections={SECTIONS}
      userLabel={user.name}
      roleLabel="Dashboard Admin"
    >
      {children}
    </DashboardShell>
  );
}
