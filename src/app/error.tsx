"use client";

import Link from "next/link";
import { CircleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";

/**
 * Segment error boundary.
 *
 * Named `ErrorBoundary` (not `GlobalError`) because this file is `error.tsx`,
 * which catches errors for the segment below the root layout — it is not the
 * `global-error.tsx` handler. The message is exposed via `role="alert"` so it
 * is announced when the boundary swaps in.
 */
export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main
      id="main-content"
      className="mx-auto flex w-full max-w-narrow flex-1 flex-col items-center justify-center px-4 py-20 text-center"
    >
      <span
        aria-hidden="true"
        className="mb-4 flex size-12 items-center justify-center rounded-full bg-danger-soft text-danger-soft-foreground"
      >
        <CircleAlert className="size-6" />
      </span>

      <h1
        role="alert"
        className="text-2xl font-semibold tracking-tight text-primary"
      >
        Terjadi kesalahan
      </h1>

      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
        Silakan coba lagi. Jika masalah berlanjut, hubungi tim KostKU.
      </p>

      {error.digest ? (
        <p className="mt-2 font-mono text-xs text-muted-foreground">
          Kode kesalahan: {error.digest}
        </p>
      ) : null}

      <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
        <Button onClick={reset}>Coba lagi</Button>
        <Button asChild variant="outline">
          <Link href="/">Kembali ke beranda</Link>
        </Button>
      </div>
    </main>
  );
}
