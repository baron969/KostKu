import { describe, expect, it } from "vitest";

import {
  isWithinPrefix,
  matchProtectedRoute,
  parsePublicRegisterRole,
  PROTECTED_ROUTE_ROLES,
  ROLES,
  ROLE_HOME,
} from "@/lib/permissions";

describe("protected route matrix", () => {
  it("matches the role dashboard roots", () => {
    expect(matchProtectedRoute("/owner")?.roles).toEqual([ROLES.OWNER]);
    expect(matchProtectedRoute("/tenant")?.roles).toEqual([ROLES.TENANT]);
    expect(matchProtectedRoute("/admin")?.roles).toEqual([ROLES.ADMIN]);
  });

  it("matches nested paths", () => {
    expect(matchProtectedRoute("/owner/properties/123")?.roles).toEqual([
      ROLES.OWNER,
    ]);
    expect(matchProtectedRoute("/admin/users")?.roles).toEqual([ROLES.ADMIN]);
  });

  it("does not match look-alike prefixes", () => {
    expect(matchProtectedRoute("/ownerish")).toBeUndefined();
    expect(matchProtectedRoute("/administrator")).toBeUndefined();
    expect(matchProtectedRoute("/tenants")).toBeUndefined();
  });

  it("leaves public routes unprotected", () => {
    expect(matchProtectedRoute("/")).toBeUndefined();
    expect(matchProtectedRoute("/kost/kost-putri-cendana")).toBeUndefined();
    expect(matchProtectedRoute("/search")).toBeUndefined();
  });

  it("uses exact segment boundaries", () => {
    expect(isWithinPrefix("/owner", "/owner")).toBe(true);
    expect(isWithinPrefix("/owner/x", "/owner")).toBe(true);
    expect(isWithinPrefix("/ownerx", "/owner")).toBe(false);
  });

  it("defines one home page and one protected prefix per role", () => {
    const roles = Object.values(ROLES);
    expect(Object.keys(ROLE_HOME).sort()).toEqual([...roles].sort());
    expect(PROTECTED_ROUTE_ROLES.map((route) => route.roles[0]).sort()).toEqual(
      [...roles].sort(),
    );
  });
});

describe("parsePublicRegisterRole", () => {
  it("accepts tenant and owner choices from step 1", () => {
    expect(parsePublicRegisterRole("TENANT")).toBe("TENANT");
    expect(parsePublicRegisterRole("OWNER")).toBe("OWNER");
  });

  it("rejects admin and any other value", () => {
    expect(parsePublicRegisterRole("ADMIN")).toBeNull();
    expect(parsePublicRegisterRole("admin")).toBeNull();
    expect(parsePublicRegisterRole("")).toBeNull();
    expect(parsePublicRegisterRole(undefined)).toBeNull();
    expect(parsePublicRegisterRole(null)).toBeNull();
  });
});
