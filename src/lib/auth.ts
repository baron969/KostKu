import { betterAuth } from "better-auth";
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { nextCookies } from "better-auth/next-js";

import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "mysql",
  }),

  // Set explicitly (rather than relying on Better Auth's implicit env lookup)
  // so `src/lib/env.ts` validation runs before the first request.
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,

  emailAndPassword: {
    enabled: true,
    // Email verification is not part of MVP baseline (PRD §15).
    requireEmailVerification: false,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },

  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // refresh once per day
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5,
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
    },
  },

  advanced: {
    database: {
      // Faster session reads (Better Auth ≥1.4).
      joins: true,
    },
    cookiePrefix: "kostku",
  },

  // Must be last: lets Server Actions set auth cookies.
  plugins: [nextCookies()],
});

export type Auth = typeof auth;
