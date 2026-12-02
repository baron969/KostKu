import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuthShell } from "@/components/layouts/auth-shell";
import { Alert } from "@/components/ui/feedback";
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
  searchParams: Promise<{ redirectTo?: string; reset?: string }>;
}) {
  const session = await getSession();

  if (session) {
    redirect(ROLE_HOME[session.user.role as Role] ?? "/dashboard");
  }

  const { redirectTo, reset } = await searchParams;

  return (
    <AuthShell
      title="Masuk ke KostKU"
      description="Temukan atau kelola kost Anda di Kota Padang."
    >
      {reset === "1" ? (
        <Alert
          tone="success"
          title="Password berhasil diperbarui"
          className="mb-4"
        >
          Silakan masuk dengan password baru Anda.
        </Alert>
      ) : null}

      <LoginForm redirectTo={redirectTo} />
    </AuthShell>
  );
}
