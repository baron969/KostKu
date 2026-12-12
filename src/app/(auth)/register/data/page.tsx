import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuthShell } from "@/components/layouts/auth-shell";
import { RegisterForm } from "@/modules/auth/components/register-form";
import { getRoleLabel } from "@/modules/auth/lib/role-options";
import { getSession } from "@/lib/session";
import {
  ROLE_HOME,
  parsePublicRegisterRole,
  type Role,
} from "@/lib/permissions";

export const metadata: Metadata = {
  title: "Daftar",
};

export const instant = false;

export default async function RegisterDataPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string | string[] }>;
}) {
  const session = await getSession();

  if (session) {
    redirect(ROLE_HOME[session.user.role as Role] ?? "/dashboard");
  }

  const { role: rawRole } = await searchParams;
  const role = parsePublicRegisterRole(
    Array.isArray(rawRole) ? rawRole[0] : rawRole,
  );

  // The role step always comes first; anything else restarts there.
  if (!role) {
    redirect("/register");
  }

  return (
    <AuthShell
      title="Isi data Anda"
      description={`Anda mendaftar sebagai ${getRoleLabel(role)}.`}
    >
      <RegisterForm role={role} />
    </AuthShell>
  );
}
