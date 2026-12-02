import Link from "next/link";
import type { ReactNode } from "react";

/**
 * AuthShell — the shared frame for login, registration, password recovery and
 * email verification. Keeping the brand/heading rhythm in one place prevents
 * the auth pages from drifting apart as new flows are added.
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
      className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-12"
    >
      <Link
        href="/"
        className="mb-8 text-lg font-bold tracking-tight text-primary"
      >
        KostKU
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          {title}
        </h1>
        {description ? (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>

      {children}
    </main>
  );
}
