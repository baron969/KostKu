import type { ReactNode } from "react";

import { requireRole } from "@/server/policies/auth-guard";
import { DashboardShell, type NavSection } from "@/components/layouts/dashboard-shell";
import { ROLES } from "@/lib/permissions";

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
 * Note: no `Suspense` boundary is needed here yet — this layout only reads
 * the session (cookie-backed). Pages that query Prisma must wrap those
 * queries in `<Suspense>`, required by `cacheComponents`.
 */
export default async function OwnerLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await requireRole(ROLES.OWNER);

  return (
    <DashboardShell
      sections={SECTIONS}
      userLabel={user.name}
      roleLabel="Dashboard Pemilik"
    >
      {children}
    </DashboardShell>
  );
}
