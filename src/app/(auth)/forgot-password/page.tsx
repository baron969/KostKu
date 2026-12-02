import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuthShell } from "@/components/layouts/auth-shell";
import { ForgotPasswordForm } from "@/modules/auth/components/forgot-password-form";
import { getSession } from "@/lib/session";
import { ROLE_HOME, type Role } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "Lupa Password",
};

export const instant = false;

export default async function ForgotPasswordPage() {
  const session = await getSession();

  if (session) {
    redirect(ROLE_HOME[session.user.role as Role] ?? "/dashboard");
  }

  return (
    <AuthShell
      title="Lupa password?"
      description="Masukkan email akun Anda dan kami akan mengirim tautan untuk membuat password baru."
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
