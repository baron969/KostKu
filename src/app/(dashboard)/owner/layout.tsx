import type { ReactNode } from "react";
import { connection } from "next/server";

import { requireRole } from "@/server/policies/auth-guard";
import { DashboardShell, type NavSection } from "@/components/layouts/dashboard-shell";
import { ROLES } from "@/lib/permissions";
import { getUnreadNotificationCount } from "@/modules/notifications/queries";

const SECTIONS: NavSection[] = [
  { title: "Utama", items: [{ href: "/owner/dashboard", label: "Dashboard" }] },
  {
    title: "Properti",
    items: [
      { href: "/owner/properties", label: "Properti" },
      { href: "/owner/rooms", label: "Kamar" },
    ],
  },
  {
    title: "Transaksi",
    items: [
      { href: "/owner/bookings", label: "Booking" },
      { href: "/owner/payments", label: "Pembayaran" },
      { href: "/owner/invoices", label: "Tagihan" },
    ],
  },
  {
    title: "Operasional",
    items: [
      { href: "/owner/tenants", label: "Penghuni" },
      { href: "/owner/reports", label: "Pengaduan" },
    ],
  },
  {
    title: "Akun",
    items: [
      { href: "/owner/profile", label: "Profil" },
      { href: "/owner/settings", label: "Pengaturan" },
    ],
  },
];

/**
 * Dashboard segments read the session via `headers()`, which is runtime data.
 * Under `cacheComponents` that must not block prerendering, so we explicitly
 * allow this segment to block instead of wrapping every page in Suspense.
 * See: https://nextjs.org/docs/messages/blocking-prerender-dynamic
 */
export const instant = false;

/**
 * Note: this segment is `instant = false`, so the layout may read the
 * session and the unread-notification count directly. Pages that query
 * Prisma must still wrap those queries in `<Suspense>` (cacheComponents).
 */
export default async function OwnerLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await requireRole(ROLES.OWNER);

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
              href: "/owner/notifications",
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
      roleLabel="Dashboard Pemilik"
    >
      {children}
    </DashboardShell>
  );
}
