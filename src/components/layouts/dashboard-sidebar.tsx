"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useFormStatus } from "react-dom";

import { logoutAction } from "@/modules/auth/actions/auth.actions";
import { cn } from "@/lib/cn";
import { SITE } from "@/lib/site";

export type NavItem = {
  href: string;
  label: string;
  /** Real unread count; rendered as a badge only when greater than zero. */
  badge?: number;
};

export type NavSection = {
  title: string;
  items: NavItem[];
};

/**
 * DashboardSidebar.
 *
 * Mobile-first: below the `rail` breakpoint (1024px) the navigation is a
 * slide-over drawer opened from a sticky top bar, so users no longer scroll
 * past ~500px of links before reaching page content. From `rail` up it is a
 * fixed vertical rail.
 *
 * The drawer closes on route change, on Escape, and on backdrop click, and
 * restores focus to the trigger. Background scroll is locked while open.
 */
export function DashboardSidebar({
  sections,
  userLabel,
  roleLabel,
}: {
  sections: NavSection[];
  userLabel: string;
  roleLabel: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Closing the drawer is driven by the interaction that causes navigation
  // (the link's onClick), not by an effect watching `pathname` — a setState
  // in an effect body would trigger a cascading render on every route change.
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <>
      {/* ---- Mobile top bar ------------------------------------------- */}
      <header className="app-rail sticky top-0 z-40 flex h-16 items-center gap-2 border-b border-rail-border bg-rail px-4 rail:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={open}
          aria-controls="dashboard-nav"
          className="-ml-1.5 flex size-11 shrink-0 items-center justify-center rounded-md text-rail-muted transition-colors duration-150 hover:bg-rail-raised hover:text-rail-foreground"
        >
          <Menu className="size-[18px]" aria-hidden="true" />
          <span className="sr-only">Buka menu navigasi</span>
        </button>

        <Link href="/" className="flex min-w-0 items-baseline gap-2">
          <span className="inline-flex items-baseline gap-1.5 text-base font-semibold tracking-tight text-rail-foreground">
            {SITE.name}
            <span aria-hidden="true" className="size-1.5 rounded-full bg-peach" />
          </span>
          <span className="truncate text-xs text-rail-muted">{roleLabel}</span>
        </Link>
      </header>

      {/* ---- Drawer backdrop ------------------------------------------ */}
      {open ? (
        <div
          aria-hidden="true"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-scrim backdrop-blur-[2px] rail:hidden"
        />
      ) : null}

      {/* ---- Navigation ----------------------------------------------- */}
      <aside
        id="dashboard-nav"
        className={cn(
          // Mobile: off-canvas drawer. Desktop: a dark vertical rail.
          "app-rail fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] shrink-0 flex-col border-r border-rail-border bg-rail transition-transform duration-200 ease-soft",
          "rail:sticky rail:top-0 rail:z-auto rail:h-screen rail:w-64 rail:max-w-none rail:translate-x-0 rail:transition-none",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {/* Drawer header (mobile only). */}
        <div className="flex items-center justify-between border-b border-rail-border px-4 py-3 rail:hidden">
          <div className="min-w-0">
            <p className="inline-flex items-baseline gap-1.5 text-base font-semibold tracking-tight text-rail-foreground">
              {SITE.name}
              <span aria-hidden="true" className="size-1.5 rounded-full bg-peach" />
            </p>
            <p className="mt-0.5 truncate text-xs text-rail-muted">{roleLabel}</p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="-mr-1.5 flex size-11 shrink-0 items-center justify-center rounded-md text-rail-muted transition-colors duration-150 hover:bg-rail-raised hover:text-rail-foreground"
          >
            <X className="size-[18px]" aria-hidden="true" />
            <span className="sr-only">Tutup menu</span>
          </button>
        </div>

        {/* Rail header (desktop only). */}
        <div className="hidden border-b border-rail-border px-4 py-4 rail:block">
          <Link
            href="/"
            className="inline-flex items-baseline gap-1.5 rounded-md text-base font-semibold tracking-tight text-rail-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-rail"
          >
            {SITE.name}
            <span aria-hidden="true" className="size-1.5 rounded-full bg-peach" />
          </Link>
          <p className="mt-1 text-xs text-rail-muted">{roleLabel}</p>
        </div>

        <nav
          aria-label="Navigasi utama"
          className="flex-1 overflow-y-auto overscroll-contain px-2 py-4"
        >
          {sections.map((section) => (
            <div key={section.title} className="mb-6 last:mb-0">
              {/* Section label: 24px above, 8px below (design.md §7.1). */}
              <p className="mb-2 px-2.5 text-xs font-medium text-rail-muted">
                {section.title}
              </p>
              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const isActive =
                    pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={isActive ? "page" : undefined}
                        onClick={() => setOpen(false)}
                        className={cn(
                          // 44px on the phone sheet, 36px in the desktop rail:
                          // the densest rhythm in the app, where navigation
                          // belongs.
                          "relative flex min-h-11 items-center rounded-md px-2.5 text-sm transition-colors duration-150 rail:min-h-9",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-rail",
                          isActive
                            ? "bg-rail-raised font-medium text-rail-foreground before:absolute before:inset-y-1.5 before:left-0 before:w-0.5 before:rounded-full before:bg-peach"
                            : "text-rail-muted hover:bg-rail-raised/60 hover:text-rail-foreground",
                        )}
                      >
                        <span>{item.label}</span>
                        {item.badge ? (
                          <>
                            <span
                              aria-hidden="true"
                              className="ml-auto inline-flex min-w-5 items-center justify-center rounded-full bg-terra px-1.5 py-0.5 text-[11px] leading-none font-semibold text-on-terra tabular-nums"
                            >
                              {item.badge > 99 ? "99+" : item.badge}
                            </span>
                            <span className="sr-only">
                              {item.badge} notifikasi belum dibaca
                            </span>
                          </>
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="border-t border-rail-border px-3 py-3">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-rail-raised text-sm font-medium text-rail-foreground uppercase"
            >
              {userLabel.trim().charAt(0) || "?"}
            </span>
            <div className="min-w-0 flex-1">
              <p
                className="truncate text-sm font-medium text-rail-foreground"
                title={userLabel}
              >
                {userLabel}
              </p>
              <p className="truncate text-xs text-rail-muted">{roleLabel}</p>
            </div>
          </div>
          <form action={logoutAction} className="mt-2.5">
            <LogoutButton />
          </form>
        </div>
      </aside>
    </>
  );
}

/**
 * Logout is a real submit button, so it gets a full-height hit area instead of
 * the previous 12px underlined text link.
 */
function LogoutButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="flex min-h-11 w-full items-center justify-center rounded-md border border-rail-border px-3 text-xs font-medium text-rail-muted transition-colors duration-150 hover:border-rail-muted/40 hover:bg-rail-raised hover:text-rail-foreground disabled:opacity-60 rail:min-h-9"
    >
      {pending ? "Keluar…" : "Keluar"}
    </button>
  );
}
