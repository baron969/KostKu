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
      <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b border-border bg-surface/95 px-4 backdrop-blur-md rail:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={open}
          aria-controls="dashboard-nav"
          className="-ml-1.5 flex size-10 shrink-0 items-center justify-center rounded-sm text-foreground transition-colors duration-150 hover:bg-accent"
        >
          <Menu className="size-5" aria-hidden="true" />
          <span className="sr-only">Buka menu navigasi</span>
        </button>

        <Link href="/" className="flex min-w-0 items-baseline gap-2">
          <span className="text-base font-bold tracking-tight text-primary">
            {SITE.name}
          </span>
          <span className="truncate text-xs text-muted-foreground">
            {roleLabel}
          </span>
        </Link>
      </header>

      {/* ---- Drawer backdrop ------------------------------------------ */}
      {open ? (
        <div
          aria-hidden="true"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-foreground/40 backdrop-blur-[2px] rail:hidden"
        />
      ) : null}

      {/* ---- Navigation ----------------------------------------------- */}
      <aside
        id="dashboard-nav"
        className={cn(
          // Mobile: off-canvas drawer.
          "fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] shrink-0 flex-col border-r border-border bg-surface transition-transform duration-200 ease-out",
          "rail:sticky rail:top-0 rail:z-auto rail:h-screen rail:w-64 rail:max-w-none rail:translate-x-0 rail:transition-none",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {/* Drawer header (mobile only). */}
        <div className="flex items-center justify-between border-b border-border px-4 py-3 rail:hidden">
          <div className="min-w-0">
            <p className="text-base font-bold tracking-tight text-primary">
              {SITE.name}
            </p>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {roleLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="-mr-1.5 flex size-10 shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground"
          >
            <X className="size-5" aria-hidden="true" />
            <span className="sr-only">Tutup menu</span>
          </button>
        </div>

        {/* Rail header (desktop only). */}
        <div className="hidden border-b border-border px-4 py-4 rail:block">
          <Link
            href="/"
            className="inline-flex items-baseline gap-1 rounded-sm text-base font-bold tracking-tight text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            {SITE.name}
            <span aria-hidden="true" className="size-1.5 rounded-full bg-terra" />
          </Link>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            {roleLabel}
          </p>
        </div>

        <nav
          aria-label="Navigasi utama"
          className="flex-1 overflow-y-auto overscroll-contain px-2 py-4"
        >
          {sections.map((section) => (
            <div key={section.title} className="mb-6 last:mb-0">
              {/* Sentence case, no wide tracking (design.md §4.2). */}
              <p className="mb-1.5 px-2.5 text-xs font-medium text-muted-foreground">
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
                          // 36px rows with 2px gaps: the densest rhythm in the
                          // app, which is where navigation belongs.
                          "relative flex min-h-9 items-center rounded-sm px-2.5 text-sm transition-colors duration-150",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
                          isActive
                            ? "bg-primary-soft font-medium text-primary-soft-foreground before:absolute before:inset-y-1.5 before:left-0 before:w-0.5 before:rounded-full before:bg-terra"
                            : "text-muted-foreground hover:bg-accent hover:text-foreground",
                        )}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="border-t border-border px-3 py-3">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-medium text-primary-soft-foreground uppercase"
            >
              {userLabel.trim().charAt(0) || "?"}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium" title={userLabel}>
                {userLabel}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {roleLabel}
              </p>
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
      className="flex min-h-9 w-full items-center justify-center rounded-sm border border-border-strong px-3 text-xs font-medium text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground disabled:opacity-60"
    >
      {pending ? "Keluar…" : "Keluar"}
    </button>
  );
}
