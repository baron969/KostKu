import Link from "next/link";
import { Suspense, type ReactNode } from "react";

import { CurrentYear } from "@/components/shared/current-year";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/feedback";
import { ROLE_HOME, type Role } from "@/lib/permissions";
import { getSession } from "@/lib/session";
import { cn } from "@/lib/cn";

/**
 * PublicShell — header + footer for public pages.
 *
 * Replaces three near-identical copies in the home, search, and kost detail
 * pages. `width="prose"` narrows the main column for reading pages.
 *
 * The account actions need the session. Pages that already resolved it (the
 * homepage) pass `session`; the rest let `PublicHeader` stream it inside a
 * Suspense boundary so `cacheComponents` keeps those routes partially
 * prerendered.
 */
function AccountActions({ session }: { session: boolean }) {
  if (session) {
    return (
      <Button asChild size="sm">
        <Link href="/dashboard">Dashboard</Link>
      </Button>
    );
  }

  return (
    <>
      <Button asChild variant="ghost" size="sm">
        <Link href="/login">Masuk</Link>
      </Button>
      <Button asChild size="sm">
        <Link href="/register">Daftar</Link>
      </Button>
    </>
  );
}

async function SessionAccountActions() {
  const session = await getSession();
  return <AccountActions session={Boolean(session)} />;
}

function AccountActionsSkeleton() {
  return (
    <div role="status" aria-busy="true" className="flex items-center gap-2">
      <span className="sr-only">Memuat status akun</span>
      <Skeleton className="h-9 w-20" />
      <Skeleton className="h-9 w-16" />
    </div>
  );
}

export function PublicHeader({ session }: { session?: boolean }) {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-sm">
      <div className="mx-auto flex h-16 w-full max-w-page items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="text-lg font-bold tracking-tight text-primary transition-colors hover:text-primary/80"
        >
          KostKU
        </Link>

        <nav aria-label="Navigasi akun" className="flex items-center gap-2">
          {session === undefined ? (
            <Suspense fallback={<AccountActionsSkeleton />}>
              <SessionAccountActions />
            </Suspense>
          ) : (
            <AccountActions session={session} />
          )}
        </nav>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-page flex-col gap-1 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          &copy; <CurrentYear /> KostKU
        </p>
        <p>Marketplace Kost Kota Padang</p>
      </div>
    </footer>
  );
}

export function PublicShell({
  children,
  width = "page",
  session,
}: {
  children: ReactNode;
  /** `prose` narrows the column for long-form reading pages. */
  width?: "page" | "prose";
  /**
   * Omit to resolve the session inside `<Suspense>`; pass a boolean when the
   * page already read it (avoids a duplicate cookie/DB read).
   */
  session?: boolean;
}) {
  return (
    <div className="flex flex-1 flex-col">
      <PublicHeader session={session} />
      <main
        id="main-content"
        className={cn(
          "mx-auto w-full flex-1 px-4 py-8 sm:px-6 sm:py-10",
          width === "prose" ? "max-w-prose" : "max-w-page",
        )}
      >
        {children}
      </main>
      <PublicFooter />
    </div>
  );
}

/** Resolves a role to its landing route, used by the home page CTA. */
export function homeForRole(role: string | undefined | null): string {
  if (!role) return "/dashboard";
  return ROLE_HOME[role as Role] ?? "/dashboard";
}
