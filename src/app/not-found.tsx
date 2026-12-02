import Link from "next/link";
import { SearchX } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="mx-auto flex w-full max-w-narrow flex-1 flex-col items-center justify-center px-4 py-20 text-center"
    >
      <span
        aria-hidden="true"
        className="mb-4 flex size-12 items-center justify-center rounded-full bg-surface-muted text-muted-foreground"
      >
        <SearchX className="size-6" />
      </span>

      <p className="font-mono text-xs text-muted-foreground">404</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight text-primary">
        Halaman tidak ditemukan
      </h1>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
        Halaman yang Anda cari mungkin sudah dipindahkan atau tidak tersedia.
      </p>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
        <Button asChild>
          <Link href="/">Kembali ke beranda</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/search">Cari kost</Link>
        </Button>
      </div>
    </main>
  );
}
