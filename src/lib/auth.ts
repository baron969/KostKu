import { betterAuth } from "better-auth";
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { nextCookies } from "better-auth/next-js";

import { env } from "@/lib/env";
import { passwordResetEmail, sendEmail, verificationEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { createNotification } from "@/modules/notifications/service";
import { NOTIFICATION_TYPES } from "@/modules/notifications/types";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "mysql",
  }),

  // Set explicitly (rather than relying on Better Auth's implicit env lookup)
  // so `src/lib/env.ts` validation runs before the first request.
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,

  // Restrict post-auth redirects/callbacks to our own origins. Better Auth
  // validates callbackURL and redirectTo against this list.
  trustedOrigins: Array.from(
    new Set([env.NEXT_PUBLIC_APP_URL, env.BETTER_AUTH_URL]),
  ),

  emailAndPassword: {
    enabled: true,
    // Verification is available but not required for the MVP baseline. This
    // keeps existing accounts usable while new accounts can verify their
    // address from the link sent on sign-up.
    requireEmailVerification: false,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    resetPasswordTokenExpiresIn: 60 * 60, // 1 hour, single use
    // A stolen session must not survive a password reset.
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      const template = passwordResetEmail({
        name: user.name,
        url,
      });

      try {
        await sendEmail({
          to: user.email,
          subject: template.subject,
          text: template.text,
          html: template.html,
        });
      } catch (error) {
        // Do not turn a mail outage into account enumeration or a 500 for the
        // requester. The server log still records the failure for operators.
        console.error("[auth] Failed to send password reset email", error);
      }
    },
  },

  emailVerification: {
    // New accounts receive a verification link. Enforcement stays off so an
    // email outage cannot lock users out of the MVP.
    sendOnSignUp: true,
    autoSignInAfterVerification: false,
    expiresIn: 60 * 60 * 24, // 24 hours
    sendVerificationEmail: async ({ user, url }) => {
      const template = verificationEmail({
        name: user.name,
        url,
      });

      try {
        await sendEmail({
          to: user.email,
          subject: template.subject,
          text: template.text,
          html: template.html,
        });
      } catch (error) {
        console.error("[auth] Failed to send verification email", error);
      }
    },
    afterEmailVerification: async (user) => {
      console.info(`[auth] Email verified for user ${user.id}`);
    },
  },

  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // refresh once per day
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5,
    },
  },

  rateLimit: {
    // Better Auth disables rate limiting in development by default. Enable it
    // everywhere so the protection is exercised in tests too.
    enabled: true,
    window: 60,
    max: 100,
    // Memory storage is per-process. A single-instance deployment is covered;
    // multi-instance deployments must switch to shared storage.
    storage: "memory",
    customRules: {
      "/sign-in/email": { window: 60, max: 5 },
      "/sign-up/email": { window: 300, max: 5 },
      "/request-password-reset": { window: 300, max: 3 },
      "/reset-password": { window: 300, max: 5 },
      "/send-verification-email": { window: 300, max: 3 },
    },
  },

  user: {
    additionalFields: {
      // Role is NEVER taken from client input. Defaults to TENANT and may
      // only be escalated server-side (PRD §5.1 rule 5).
      role: {
        type: "string",
        required: false,
        defaultValue: "TENANT",
        input: false,
      },
      status: {
        type: "string",
        required: false,
        defaultValue: "ACTIVE",
        input: false,
      },
      phone: {
        type: "string",
        required: false,
        input: true,
      },
      // Never taken from client input; toggled server-side from the owner
      // profile form, like role/status above.
      showWhatsAppContact: {
        type: "boolean",
        required: false,
        defaultValue: true,
        input: false,
      },
    },
  },

  databaseHooks: {
    account: {
      update: {
        // Fires for both change-password (signed in) and reset-password
        // (forgot password), which have no session user to key on. The path
        // guard keeps unrelated account updates (OAuth token refresh) out.
        after: async (account, context) => {
          if (
            context?.path !== "/change-password" &&
            context?.path !== "/reset-password"
          ) {
            return;
          }

          try {
            await createNotification({
              userId: account.userId,
              title: "Password berhasil diubah",
              message:
                "Password akun Anda baru saja diubah. Jika bukan Anda yang mengubahnya, segera ubah kembali password Anda.",
              type: NOTIFICATION_TYPES.ACCOUNT_PASSWORD_CHANGED,
            });
          } catch (error) {
            // A notification failure must never fail the password change.
            console.error("[auth] Failed to create password-changed notification", error);
          }
        },
      },
    },
  },

  advanced: {
    database: {
      // Faster session reads (Better Auth ≥1.4).
      joins: true,
    },
    cookiePrefix: "kostku",
    // `Secure` is automatic when the configured base URL is HTTPS. Tie it to
    // the URL (not NODE_ENV) so a local production build over HTTP can still
    // be exercised without weakening a real HTTPS deployment.
    useSecureCookies: new URL(env.BETTER_AUTH_URL).protocol === "https:",
  },

  // Must be last: lets Server Actions set auth cookies.
  plugins: [nextCookies()],
});

export type Auth = typeof auth;
