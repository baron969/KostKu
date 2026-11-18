import { auth } from "@/lib/auth";
import { headers } from "next/headers";

/**
 * Server-side session accessor.
 *
 * Returns `null` when unauthenticated rather than throwing, so callers can
 * decide between `redirect()` (pages) and `401` (route handlers).
 */
export async function getSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

export type Session = NonNullable<Awaited<ReturnType<typeof getSession>>>;
export type SessionUser = Session["user"];
