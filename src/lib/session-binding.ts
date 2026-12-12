/**
 * User-Agent binding for server-side session checks.
 *
 * Better Auth stores the user-agent that created the session. A stolen
 * session cookie presented from another browser or device has a different
 * user-agent and is rejected by `getSession()`. Legacy sessions without a
 * recorded user-agent stay valid; once a real one is present, a missing or
 * different current user-agent fails closed.
 */
export function isUserAgentBound(
  storedUserAgent: string | null | undefined,
  currentUserAgent: string | null | undefined,
): boolean {
  if (!storedUserAgent) return true;
  return currentUserAgent === storedUserAgent;
}
