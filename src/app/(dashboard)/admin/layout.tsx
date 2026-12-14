import type { ReactNode } from "react";
import { connection } from "next/server";

import { requireRole } from "@/server/policies/auth-guard";
import { DashboardShell, type NavSection } from "@/components/layouts/dashboard-shell";
import { ROLES } from "@/lib/permissions";
import { getUnreadNotificationCount } from "@/modules/notifications/queries";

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
              href: "/admin/notifications",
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
      roleLabel="Dashboard Admin"
    >
      {children}
    </DashboardShell>
  );
}
