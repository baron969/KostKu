import { createAuthClient } from "better-auth/react";

/**
 * Browser Better Auth client (same-origin). Used only where the interaction
 * must go through the HTTP auth endpoint so its database hooks fire with
 * their endpoint path — currently change-password in owner settings, whose
 * credential-changed notification keys off `/change-password`.
 */
export const authClient = createAuthClient();
