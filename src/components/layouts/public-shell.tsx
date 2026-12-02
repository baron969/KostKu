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
      <div className="mx-auto flex h-16 w-full max-w-page items-center gap-2 px-4 sm:px-6">
        <Link
          href="/"
          className="text-lg font-bold tracking-tight text-primary transition-colors hover:text-primary/80"
        >
          {SITE.name}
        </Link>

        <div className="ml-4 hidden md:block">
          <PublicNav />
        </div>

        <div className="ml-auto flex items-center gap-2">
          <nav aria-label="Navigasi akun" className="flex items-center gap-2">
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
    <footer className="mt-16 border-t border-border bg-surface">
      <div className="mx-auto w-full max-w-page px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div>
            <Link
              href="/"
              className="text-lg font-bold tracking-tight text-primary"
            >
              {SITE.name}
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {SITE.description}
            </p>
            <p className="mt-4 text-sm text-muted-foreground">
              {SITE.city}, {SITE.region}
            </p>
          </div>

          {FOOTER_LINKS.map((group) => (
            <div key={group.title}>
              <h2 className="text-sm font-semibold text-foreground">
                {group.title}
              </h2>
              <ul className="mt-3 space-y-2">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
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
