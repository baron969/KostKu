import Link from "next/link";
import type { ReactNode } from "react";

import { SITE } from "@/lib/site";

/**
 * AuthShell — the shared frame for login, registration, password recovery and
 * email verification. Keeping the brand/heading rhythm in one place prevents
 * the auth pages from drifting apart as new flows are added.
 *
 * Per design.md §7.4: simple and focused, the form sits in a clear card, the
 * brand stays visible, and nothing decorative competes with filling it in.
 */
export function AuthShell({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <main
      id="main-content"
      className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-12 sm:py-16"
    >
      <Link
        href="/"
        className="mb-8 inline-flex items-baseline gap-1 self-start rounded-sm text-lg font-bold tracking-tight text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        {SITE.name}
        <span aria-hidden="true" className="size-1.5 rounded-full bg-terra" />
      </Link>

      <div className="rounded-xl border border-border bg-surface p-6 shadow-sm sm:p-8">
        <div className="mb-6">
          <span
            aria-hidden="true"
            className="mb-5 block h-px w-10 bg-terra"
          />
          <h1 className="text-2xl font-semibold tracking-tight text-balance text-primary">
            {title}
          </h1>
          {description ? (
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>

        {children}
      </div>

      <p className="mt-6 text-center font-mono text-xs text-muted-foreground">
        {SITE.city}, {SITE.region}
      </p>
    </main>
  );
}
