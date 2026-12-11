import { describe, expect, it } from "vitest";

import {
  contentSecurityPolicy,
  securityHeaders,
} from "@/lib/security-headers";

function headerMap(isProduction: boolean) {
  return new Map(
    securityHeaders({
      isDevelopment: !isProduction,
      isProduction,
    }).map((header) => [header.key, header.value]),
  );
}

describe("securityHeaders", () => {
  it("sends the baseline hardening headers", () => {
    const headers = headerMap(true);

    expect(headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(headers.get("X-Frame-Options")).toBe("DENY");
    expect(headers.get("Referrer-Policy")).toBe(
      "strict-origin-when-cross-origin",
    );
    expect(headers.get("Permissions-Policy")).toContain("camera=()");
    expect(headers.get("Cross-Origin-Opener-Policy")).toBe("same-origin");
  });

  it("sends HSTS only for a production build", () => {
    expect(headerMap(true).get("Strict-Transport-Security")).toContain(
      "max-age=31536000",
    );
    expect(headerMap(false).has("Strict-Transport-Security")).toBe(false);
  });

  it("disables eval and the HMR websocket in production", () => {
    const csp = contentSecurityPolicy({ isDevelopment: false });

    expect(csp).not.toContain("'unsafe-eval'");
    expect(csp).not.toContain("ws:");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("base-uri 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("form-action 'self'");
  });

  it("keeps the development-only escape hatches", () => {
    const csp = contentSecurityPolicy({ isDevelopment: true });

    expect(csp).toContain("'unsafe-eval'");
    expect(csp).toContain("ws:");
  });
});
