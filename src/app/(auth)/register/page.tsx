import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuthShell } from "@/components/layouts/auth-shell";
import { RoleSelectionForm } from "@/modules/auth/components/role-selection-form";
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
    <AuthShell
      title="Buat Akun KostKU"
      description="Pilih jenis akun sesuai kebutuhan Anda."
    >
      <RoleSelectionForm />
    </AuthShell>
  );
}
