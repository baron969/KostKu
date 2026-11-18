import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { LoginForm } from "@/modules/auth/components/login-form";
import { getSession } from "@/lib/session";
import { ROLE_HOME, type Role } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "Masuk",
};

export const instant = false;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirectTo?: string }>;
}) {
  const session = await getSession();

  if (session) {
    redirect(ROLE_HOME[session.user.role as Role] ?? "/dashboard");
  }

  const { redirectTo } = await searchParams;

  return (
    <main
      id="main-content"
      className="mx-auto flex w-full max-w-narrow flex-1 flex-col justify-center px-4 py-12"
    >
      <Link
        href="/"
        className="mb-8 text-lg font-bold tracking-tight text-primary"
      >
        KostKU
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Masuk ke KostKU
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Temukan atau kelola kost Anda di Kota Padang.
        </p>
      </div>

      <LoginForm redirectTo={redirectTo} />
    </main>
  );
}
