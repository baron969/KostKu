import { AUTH_ROUTE_PREFIXES } from "@/lib/permissions";

/**
 * Validates a user-supplied redirect target before it is handed to
 * `redirect()`.
 *
 * Only same-origin, absolute *paths* are allowed. Everything else is
 * discarded and the caller falls back to a role dashboard:
 *
 *   - `https://evil.example` — absolute URL (open redirect).
 *   - `//evil.example`      — protocol-relative URL.
 *   - `/\evil.example`      — backslash normalisation trick in some browsers.
 *   - control characters     — header/URL splitting attempts.
 *   - auth pages             — would bounce the user straight back to login.
 *
 * Returning `null` means "not safe to use"; it never throws.
 */
export function toSafeRedirectPath(
  value: string | null | undefined,
): string | null {
  if (!value) return null;

  // Must be a root-relative path, never a URL with its own origin.
  if (!value.startsWith("/") || value.startsWith("//")) return null;

  // Some browsers treat "\" as "/" — reject instead of normalising.
  if (value.includes("\\")) return null;

  // Reject control characters (e.g. \n, \r, \t, NUL).
  if (/[\u0000-\u001F\u007F]/.test(value)) return null;

  let pathname: string;

  try {
    pathname = new URL(value, "http://kostku.local").pathname;
  } catch {
    return null;
  }

  // Sending an authenticated user to an auth page would cause a loop.
  if (isAuthPath(pathname)) return null;

  // Catch encoded variants such as `/%6Cogin`, which the server may decode.
  try {
    const decoded = decodeURIComponent(pathname);
    if (decoded !== pathname && isAuthPath(decoded)) return null;
  } catch {
    // Malformed percent-encoding — not a path we can trust.
    return null;
  }

  return value;
}

function isAuthPath(pathname: string): boolean {
  return AUTH_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}
