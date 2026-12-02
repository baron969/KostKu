"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { SITE } from "@/lib/site";

const NAV_ITEMS = [
  { href: "/search", label: "Cari Kost" },
  { href: "/cara-kerja", label: "Cara Kerja" },
  { href: "/tentang", label: "Tentang" },
  { href: "/faq", label: "FAQ" },
] as const;

export function PublicNav() {
  return (
    <nav aria-label="Navigasi utama" className="hidden items-center gap-0.5 md:flex">
      {NAV_ITEMS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="relative rounded-sm px-3 py-2 text-sm font-medium text-muted-foreground transition-colors duration-200 hover:text-foreground after:absolute after:inset-x-3 after:-bottom-px after:h-px after:origin-left after:scale-x-0 after:bg-terra after:transition-transform after:duration-300 after:ease-soft after:content-[''] hover:after:scale-x-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-wall"
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

/**
 * Mobile navigation drawer.
 *
 * Rendered only while open so closed links never stay in the tab order. Focus
 * moves to the close button on open and returns to the trigger on close.
 *
 * Deliberately does not read `usePathname()`: this component sits in the
 * header of every public page, and a runtime URL hook there blocks
 * prerendering under `cacheComponents`.
 */
export function PublicMobileMenu() {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  function closeMenu() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  useEffect(() => {
    if (!open) return;

    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }

      if (event.key !== "Tab") return;

      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])',
      );
      if (!focusable || focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="public-mobile-menu"
        className="inline-flex size-10 items-center justify-center rounded-sm text-foreground transition-colors duration-150 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-wall md:hidden"
      >
        <Menu className="size-5" aria-hidden="true" />
        <span className="sr-only">Buka menu</span>
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            aria-label="Tutup menu"
            onClick={closeMenu}
            className="drawer-backdrop absolute inset-0 bg-foreground/40 backdrop-blur-[2px]"
          />

          <div
            ref={dialogRef}
            id="public-mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi"
            className="drawer-panel absolute inset-y-0 right-0 flex w-80 max-w-[85vw] flex-col border-l border-border bg-paper shadow-lg"
          >
            <div className="flex h-16 items-center justify-between border-b border-border px-4">
              <span className="inline-flex items-baseline gap-1 text-lg font-bold tracking-tight text-primary">
                {SITE.name}
                <span aria-hidden="true" className="size-1.5 rounded-full bg-terra" />
              </span>
              <button
                ref={closeRef}
                type="button"
                onClick={closeMenu}
                className="inline-flex size-10 items-center justify-center rounded-sm text-foreground transition-colors duration-150 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
              >
                <X className="size-5" aria-hidden="true" />
                <span className="sr-only">Tutup menu</span>
              </button>
            </div>

            <nav aria-label="Navigasi utama" className="flex flex-col gap-0.5 p-3">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex min-h-12 items-center rounded-sm px-3 text-base font-medium text-foreground transition-colors duration-150 hover:bg-accent"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="mt-auto border-t border-border p-4">
              <Link
                href="/kontak"
                onClick={() => setOpen(false)}
                className="text-sm font-medium text-terra-text underline underline-offset-4"
              >
                Hubungi KostKU
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
