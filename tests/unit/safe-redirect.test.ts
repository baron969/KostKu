import { describe, expect, it } from "vitest";

import { toSafeRedirectPath } from "@/lib/safe-redirect";

describe("toSafeRedirectPath", () => {
  it("keeps same-origin absolute paths", () => {
    expect(toSafeRedirectPath("/owner/dashboard")).toBe("/owner/dashboard");
    expect(toSafeRedirectPath("/search?district=pauh&page=2")).toBe(
      "/search?district=pauh&page=2",
    );
    expect(toSafeRedirectPath("/kost/kost-abc?ref=home")).toBe(
      "/kost/kost-abc?ref=home",
    );
  });

  it("rejects empty input", () => {
    expect(toSafeRedirectPath(undefined)).toBeNull();
    expect(toSafeRedirectPath(null)).toBeNull();
    expect(toSafeRedirectPath("")).toBeNull();
  });

  it("rejects absolute and protocol-relative URLs", () => {
    expect(toSafeRedirectPath("https://evil.example/owner")).toBeNull();
    expect(toSafeRedirectPath("//evil.example/owner")).toBeNull();
    expect(toSafeRedirectPath("///evil.example")).toBeNull();
  });

  it("rejects relative paths without a leading slash", () => {
    expect(toSafeRedirectPath("owner/dashboard")).toBeNull();
    expect(toSafeRedirectPath("../admin")).toBeNull();
  });

  it("rejects backslash normalisation tricks", () => {
    expect(toSafeRedirectPath("/\\evil.example")).toBeNull();
    expect(toSafeRedirectPath("/dashboard\\..\\admin")).toBeNull();
  });

  it("rejects control characters", () => {
    expect(toSafeRedirectPath("/dashboard\nLocation: https://evil.example")).toBeNull();
    expect(toSafeRedirectPath("/dashboard\r\nSet-Cookie: x=y")).toBeNull();
    expect(toSafeRedirectPath("/dash\u0000board")).toBeNull();
  });

  it("rejects auth routes to avoid a login loop", () => {
    expect(toSafeRedirectPath("/login")).toBeNull();
    expect(toSafeRedirectPath("/login?redirectTo=/owner")).toBeNull();
    expect(toSafeRedirectPath("/login/")).toBeNull();
    expect(toSafeRedirectPath("/register")).toBeNull();
  });

  it("rejects encoded auth routes", () => {
    expect(toSafeRedirectPath("/%6Cogin")).toBeNull();
  });

  it("allows paths that merely start with an auth prefix string", () => {
    expect(toSafeRedirectPath("/login-help")).toBe("/login-help");
  });
});
