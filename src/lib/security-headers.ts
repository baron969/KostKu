/**
 * HTTP security headers (TDD §14.1 "Application": secure headers + CSP).
 *
 * CSP is delivered as a static header rather than a per-request nonce:
 * the app uses Cache Components/PPR, and nonce-based CSP forces every page to
 * be dynamically rendered (see next/dist/docs/.../content-security-policy.md).
 * `'unsafe-inline'` for scripts is therefore required by Next.js' inline
 * bootstrap; every other escape hatch stays closed.
 *
 * Keep this module framework-agnostic so the header set can be unit-tested.
 */
export type SecurityHeader = { key: string; value: string };

type SecurityHeaderOptions = {
  isDevelopment: boolean;
  isProduction: boolean;
};

export function contentSecurityPolicy({
  isDevelopment,
}: Pick<SecurityHeaderOptions, "isDevelopment">): string {
  return [
    "default-src 'self'",
    // 'unsafe-eval' only for React's development debugging helpers and HMR.
    `script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self' data:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    // Dev server needs the HMR websocket; production stays same-origin only.
    `connect-src 'self'${isDevelopment ? " ws: wss:" : ""}`,
  ].join("; ");
}

export function securityHeaders({
  isDevelopment,
  isProduction,
}: SecurityHeaderOptions): SecurityHeader[] {
  const headers: SecurityHeader[] = [
    {
      key: "Content-Security-Policy",
      value: contentSecurityPolicy({ isDevelopment }),
    },
    // Stop MIME sniffing (e.g. an uploaded text file rendered as a script).
    { key: "X-Content-Type-Options", value: "nosniff" },
    // Clickjacking: legacy header kept for browsers without frame-ancestors.
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), payment=(), usb=(), geolocation=(self)",
    },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
    { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
  ];

  // HSTS only makes sense on an HTTPS deployment. Browsers ignore it over
  // plain HTTP, so this does not affect the local production smoke test.
  if (isProduction) {
    headers.push({
      key: "Strict-Transport-Security",
      value: "max-age=31536000; includeSubDomains",
    });
  }

  return headers;
}
