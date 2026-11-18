import { redirect } from "next/navigation";

import { requireAnyRole } from "@/server/policies/auth-guard";
import { ROLE_HOME, type Role } from "@/lib/permissions";

export const instant = false;

/**
 * Post-login router. Resolves the role server-side and forwards the user to
 * the correct dashboard. Keeping this as a real route (not a client redirect)
 * means `proxy.ts` only ever needs to check "is there a session".
 */
export default async function DashboardRouterPage() {
  const user = await requireAnyRole();
  redirect(ROLE_HOME[user.role as Role] ?? "/");
}
