import { auth } from "@/lib/auth";
import type { Role } from "@/lib/permissions";
import { headers } from "next/headers";

/**
 * Server-side session accessor.
 *
 * Returns `null` when unauthenticated rather than throwing, so callers can
 * decide between `redirect()` (pages) and `401` (route handlers).
 *
 * A suspended/banned account loses access immediately, even if it still holds
 * a valid cookie. That closes the gap between "admin suspends user" and
 * "session naturally expires".
 */
export async function getSession() {
  const session = await auth.api.getSession({
    headers: await headers(),
    // Authoritative read: bypass the 5-minute signed cookie cache so a
    // revoked session (logout, password reset, suspension) stops working
    // immediately rather than lingering until the cache expires.
    query: { disableCookieCache: true },
  });

  if (!session) return null;
  if (session.user.status !== "ACTIVE") return null;

  return session;
}

export type Session = NonNullable<Awaited<ReturnType<typeof getSession>>>;
export type SessionUser = Session["user"];

/**
 * API-route guard. Mirrors the page-level `requireRole`, but returns a
 * `Response` instead of redirecting. Route handlers can `return` the response
 * directly.
 *
 * `proxy.ts` is optimistic only; this is the authoritative check.
 */
export async function requireApiUser(): Promise<
  { user: SessionUser; response: null } | { user: null; response: Response }
> {
  const session = await getSession();

  if (!session) {
    return {
      user: null,
      response: Response.json(
        { error: "UNAUTHORIZED", message: "Sesi tidak valid." },
        { status: 401 },
      ),
    };
  }

  return { user: session.user, response: null };
}

export async function requireApiRole(
  roles: Role | readonly Role[],
): Promise<
  { user: SessionUser; response: null } | { user: null; response: Response }
> {
  const result = await requireApiUser();

  if (!result.user) return result;

  const allowed = Array.isArray(roles) ? roles : [roles];

  if (!allowed.includes(result.user.role as Role)) {
    return {
      user: null,
      response: Response.json(
        { error: "FORBIDDEN", message: "Anda tidak memiliki akses." },
        { status: 403 },
      ),
    };
  }

  return { user: result.user, response: null };
}
