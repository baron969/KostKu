import type { UserRole } from "@/generated/prisma/enums";

/**
 * Role hierarchy is flat: ADMIN, OWNER and TENANT are independent.
 * There is no implicit inheritance — permissions are explicit (TDD §6.2).
 */
export const ROLES = {
  ADMIN: "ADMIN",
  OWNER: "OWNER",
  TENANT: "TENANT",
} as const satisfies Record<string, UserRole>;

export type Role = UserRole;

/** Landing route per role after login. */
export const ROLE_HOME: Record<Role, string> = {
  ADMIN: "/admin/dashboard",
  OWNER: "/owner/dashboard",
  TENANT: "/tenant/dashboard",
};

/** Route-prefix → roles allowed to access it. Enforced in src/proxy.ts. */
export const PROTECTED_ROUTE_ROLES: ReadonlyArray<{
  prefix: string;
  roles: readonly Role[];
}> = [
  { prefix: "/owner", roles: [ROLES.OWNER] },
  { prefix: "/tenant", roles: [ROLES.TENANT] },
  { prefix: "/admin", roles: [ROLES.ADMIN] },
];

/** True for the prefix itself and any child path, never for look-alikes. */
export function isWithinPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

/**
 * Resolves the protected-route entry that governs `pathname`.
 * Returns `undefined` for public paths. Shared by proxy and tests so the
 * role matrix is verified without duplicating the matching rule.
 */
export function matchProtectedRoute(pathname: string) {
  return PROTECTED_ROUTE_ROLES.find((route) =>
    isWithinPrefix(pathname, route.prefix),
  );
}

/** Routes reachable while unauthenticated. */
export const PUBLIC_ROUTE_PREFIXES = ["/", "/kost", "/search"] as const;

/** Auth pages — an already-authenticated user is redirected away. */
export const AUTH_ROUTE_PREFIXES = ["/login", "/register", "/forgot-password"] as const;
