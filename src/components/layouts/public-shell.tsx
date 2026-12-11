import Link from "next/link";
import { Suspense, type ReactNode } from "react";

import { CurrentYear } from "@/components/shared/current-year";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/feedback";
import { ROLE_HOME, type Role } from "@/lib/permissions";
import { getSession } from "@/lib/session";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/cn";
import { PublicMobileMenu, PublicNav } from "./public-nav";

/**
 * PublicShell — header + footer for public pages.
 *
 * The account actions need the session. Pages that already resolved it (the
 * homepage) pass `session`; the rest let `PublicHeader` stream it inside a
 * Suspense boundary so `cacheComponents` keeps those routes partially
 * prerendered.
 */
function AccountActions({ session }: { session: boolean }) {
  if (session) {
    return (
      <Button asChild>
        <Link href="/dashboard">Dashboard</Link>
      </Button>
    );
  }

  return (
    <>
      <Link
        href="/login"
        className="inline-flex min-h-11 items-center rounded-md px-3 text-sm font-medium text-foreground transition-colors duration-150 hover:text-terra-text"
      >
        Masuk
      </Link>
      <Button asChild>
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
      <Skeleton className="h-11 w-20" />
      <Skeleton className="h-11 w-16" />
    </div>
  );
}

/**
 * Brand wordmark.
 *
 * The final logo is still open (design.md §15), so this is deliberately just
 * the product name in the interface face — no gradient tile, no sparkle.
 */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-baseline gap-1.5 text-lg font-semibold tracking-tight text-primary",
        className,
      )}
    >
      {SITE.name}
      <span aria-hidden="true" className="size-1.5 rounded-full bg-terra" />
    </span>
  );
}

export function PublicHeader({ session }: { session?: boolean }) {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-wall">
      <div className="mx-auto flex h-16 w-full max-w-page items-center gap-2 px-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-sm transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-wall"
        >
          <Wordmark />
          <span className="sr-only">Beranda {SITE.name}</span>
        </Link>

        <div className="ml-6 hidden md:block">
          <PublicNav />
        </div>

        <div className="ml-auto flex items-center gap-1.5">
          <nav aria-label="Navigasi akun" className="flex items-center gap-1.5">
            {session === undefined ? (
              <Suspense fallback={<AccountActionsSkeleton />}>
                <SessionAccountActions />
              </Suspense>
            ) : (
              <AccountActions session={session} />
            )}
          </nav>
          <PublicMobileMenu />
        </div>
      </div>
    </header>
  );
}

const FOOTER_LINKS = [
  {
    title: "Jelajahi",
    links: [
      { href: "/search", label: "Cari kost" },
      { href: "/tentang", label: "Tentang KostKU" },
      { href: "/cara-kerja", label: "Cara kerja" },
    ],
  },
  {
    title: "Bantuan",
    links: [
      { href: "/faq", label: "Pertanyaan umum" },
      { href: "/kontak", label: "Kontak" },
      { href: "/register", label: "Buat akun pemilik" },
    ],
  },
  {
    title: "Ketentuan",
    links: [
      { href: "/kebijakan-privasi", label: "Kebijakan privasi" },
      { href: "/syarat-ketentuan", label: "Syarat & ketentuan" },
    ],
  },
] as const;

export function PublicFooter() {
  return (
    <footer className="mt-20 border-t border-border bg-paper">
      <div className="mx-auto w-full max-w-page px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.7fr_1fr_1fr_1fr] md:gap-8">
          <div>
            <Link
              href="/"
              className="inline-block rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
            >
              <Wordmark />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              {SITE.description}
            </p>
            <p className="mt-4 text-xs text-muted-foreground">
              {SITE.city}, {SITE.region}
            </p>
          </div>

          {FOOTER_LINKS.map((group) => (
            <div key={group.title}>
              <h2 className="text-sm font-semibold text-foreground">
                {group.title}
              </h2>
              <ul className="mt-3.5 space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; <CurrentYear /> {SITE.name}. Seluruh hak dilindungi.
          </p>
          <p>Katalog kost untuk {SITE.city}.</p>
        </div>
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
          "mx-auto w-full flex-1 px-4 py-6 sm:px-6 sm:py-10",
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
