import type { ReactNode } from "react";

import { cn } from "@/lib/cn";
import { DashboardSidebar, type NavSection } from "./dashboard-sidebar";

export type { NavSection };

/**
 * DashboardShell.
 *
 * Two-column from the `rail` breakpoint, single column below it. `<main>` is
 * the skip-link target and is deliberately *not* `overflow-x-hidden` — hiding
 * overflow masks real layout bugs instead of fixing them.
 *
 * The content area uses the warm light neutral ramp (design.md §4.4/§4.6):
 * `.app-surface` re-maps the semantic tokens so every child inherits the ink
 * text, card surface, and 8% hairline without a JSX rewrite. The rail keeps its
 * own dark surface via `DashboardSidebar`.
 */
export function DashboardShell({
  sections,
  userLabel,
  roleLabel,
  children,
}: {
  sections: NavSection[];
  userLabel: string;
  roleLabel: string;
  children: ReactNode;
}) {
  return (
    <div className="app-surface flex min-h-screen flex-col bg-page rail:flex-row">
      <DashboardSidebar
        sections={sections}
        userLabel={userLabel}
        roleLabel={roleLabel}
      />
      <main
        id="main-content"
        className="flex-1 px-5 py-6 sm:px-6 rail:px-8 rail:py-8"
      >
        <div className="mx-auto w-full max-w-[96rem]">{children}</div>
      </main>
    </div>
  );
}

/**
 * PageHeader — one heading rhythm for every page.
 *
 * Keeps `h1` at a single size across the app so owner, tenant and admin screens
 * cannot drift apart.
 */
export function PageHeader({
  title,
  description,
  eyebrow,
  actions,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  /** Small context line above the title, e.g. a district name. */
  eyebrow?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between",
        className,
      )}
    >
      <div className="min-w-0 space-y-2">
        {eyebrow ? (
          <p className="text-xs text-muted-foreground">{eyebrow}</p>
        ) : null}
        <h1 className="type-page text-foreground">{title}</h1>
        {description ? (
          <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      ) : null}
    </div>
  );
}

/** Standard vertical rhythm between page sections. */
export function PageStack({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn("space-y-8", className)}>{children}</div>;
}
