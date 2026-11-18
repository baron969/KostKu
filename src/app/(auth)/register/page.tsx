import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { RegisterForm } from "@/modules/auth/components/register-form";
import { getSession } from "@/lib/session";
import { ROLE_HOME, type Role } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "Daftar",
};

export const instant = false;

export default async function RegisterPage() {
  const session = await getSession();

  if (session) {
    redirect(ROLE_HOME[session.user.role as Role] ?? "/dashboard");
  }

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
          Buat Akun KostKU
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Pilih jenis akun sesuai kebutuhan Anda.
        </p>
      </div>

      <RegisterForm />
    </main>
  );
}
