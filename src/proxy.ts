import { NextResponse, type NextRequest } from "next/server";

import { getSessionCookie } from "better-auth/cookies";
import { AUTH_ROUTE_PREFIXES, PROTECTED_ROUTE_ROLES } from "@/lib/permissions";

/**
 * Next.js 16 renamed `middleware.ts` → `proxy.ts`.
 *
 * This layer performs OPTIMISTIC checks only:
 *   - cookie presence
 *   - role claim from the session cookie cache
 *
 * It is NOT a security boundary. Every server action and route handler MUST
 * re-verify session + resource ownership (TDD §6.3, §14.2).
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Must match `advanced.cookiePrefix` in src/lib/auth.ts — without this the
  // helper looks for `better-auth.*` cookies and always returns null.
  const sessionCookie = getSessionCookie(request, {
    cookiePrefix: "kostku",
  });

  const protectedRoute = PROTECTED_ROUTE_ROLES.find(
    (route) => pathname === route.prefix || pathname.startsWith(`${route.prefix}/`),
  );

  const isAuthRoute = AUTH_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  // ── Unauthenticated visitor hitting a protected area ──────────
  if (protectedRoute && !sessionCookie) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // ── Authenticated user on a protected area: let the page's own
  //    server-side guard resolve the role (authoritative check).
  if (protectedRoute && sessionCookie) {
    return NextResponse.next();
  }

  // ── Auth pages: bounce signed-in users to their dashboard.
  //    Role is resolved server-side on the target page, so here we only
  //    send them to the generic post-login router.
  if (isAuthRoute && sessionCookie) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Run on everything except:
     *   - Next internals and static assets
     *   - the Better Auth API (it manages its own cookies)
     */
    "/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
