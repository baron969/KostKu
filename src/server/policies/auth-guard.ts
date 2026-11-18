import { redirect } from "next/navigation";

import { getSession } from "@/lib/session";
import { ROLE_HOME, type Role } from "@/lib/permissions";

/**
 * Page-level guard. Call at the top of every protected server component.
 *
 * Returns the authenticated user or redirects. Never rely on `proxy.ts`
 * alone — that layer is optimistic only (TDD §6.3).
 */
export async function requireUser(redirectTo?: string) {
  const session = await getSession();

  if (!session) {
    const target = redirectTo ? `?redirectTo=${encodeURIComponent(redirectTo)}` : "";
    redirect(`/login${target}`);
  }

  return session.user;
}

/**
 * Require a specific role. Redirects a signed-in user of the wrong role to
 * their own dashboard instead of showing a 403 — better UX, and it avoids
 * leaking the existence of other roles' areas.
 */
export async function requireRole(role: Role, redirectTo?: string) {
  const user = await requireUser(redirectTo);

  if (user.role !== role) {
    redirect(ROLE_HOME[user.role as Role] ?? "/");
  }

  return user;
}

/** Role-agnostic guard used by the `/dashboard` router page. */
export async function requireAnyRole() {
  return requireUser();
}
