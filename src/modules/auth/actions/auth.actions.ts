"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { APIError } from "better-auth/api";

import { auth } from "@/lib/auth";
import { actionRateLimitKey } from "@/lib/action-rate-limit";
import {
  checkRateLimit,
  consumeRateLimit,
  recordFailure,
  resetRateLimit,
} from "@/lib/rate-limit";
import { prisma } from "@/lib/prisma";
import { ROLE_HOME, type Role } from "@/lib/permissions";
import { toSafeRedirectPath } from "@/lib/safe-redirect";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resendVerificationSchema,
  resetPasswordSchema,
  type ForgotPasswordInput,
  type LoginInput,
  type RegisterInput,
  type ResendVerificationInput,
  type ResetPasswordInput,
} from "@/modules/auth/schemas/auth.schema";

export type ActionResult<T = undefined> =
  | { ok: true; data?: T }
  | { ok: false; message: string; fieldErrors?: Record<string, string[]> };

function fieldErrorsFrom(error: {
  issues: ReadonlyArray<{ path: PropertyKey[]; message: string }>;
}) {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "_form");
    (fieldErrors[key] ??= []).push(issue.message);
  }
  return fieldErrors;
}

function isRateLimitError(error: unknown): boolean {
  return (
    error instanceof APIError &&
    (error.statusCode === 429 || error.status === 429)
  );
}

const RATE_LIMIT_MESSAGE =
  "Terlalu banyak percobaan. Tunggu beberapa saat lalu coba lagi.";

const LOGIN_WINDOW_MS = 10 * 60 * 1000;
const LOGIN_MAX_FAILURES = 5;

/**
 * Server Actions call `auth.api.*` in-process, bypassing the HTTP-level
 * limiter. This closes that gap for the login form.
 *
 * The check happens before password verification so a blocked IP cannot keep
 * brute-forcing even when it rotates the target email.
 */
async function checkLoginRateLimit(): Promise<ActionResult | null> {
  const key = await actionRateLimitKey("login");
  const state = checkRateLimit(key, LOGIN_MAX_FAILURES, LOGIN_WINDOW_MS);

  if (state.allowed) return null;

  return {
    ok: false,
    message: `Terlalu banyak percobaan masuk. Coba lagi dalam ${state.retryAfterSeconds} detik.`,
  };
}

async function recordLoginFailure(): Promise<void> {
  recordFailure(await actionRateLimitKey("login"), LOGIN_WINDOW_MS);
}

async function clearLoginFailures(): Promise<void> {
  resetRateLimit(await actionRateLimitKey("login"));
}

const EMAIL_WINDOW_MS = 15 * 60 * 1000;

/**
 * In-process budget for Server Actions that do not send email but still cost
 * database work or token checks. Server Actions bypass Better Auth's HTTP
 * limiter, so they need their own guard.
 */
async function consumeActionBudget(
  scope: string,
  max: number,
  windowMs = EMAIL_WINDOW_MS,
): Promise<ActionResult | null> {
  const key = await actionRateLimitKey(scope);
  const state = consumeRateLimit(key, max, windowMs);

  if (state.allowed) return null;

  return {
    ok: false,
    message: `Terlalu banyak permintaan. Coba lagi dalam ${state.retryAfterSeconds} detik.`,
  };
}

async function consumeEmailBudget(scope: string): Promise<ActionResult | null> {
  return consumeActionBudget(scope, 3);
}

export async function registerAction(
  input: RegisterInput,
): Promise<ActionResult> {
  const parsed = registerSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      message: "Data registrasi tidak valid.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }

  const { name, email, phone, password, role } = parsed.data;

  const limited = await consumeActionBudget("register", 5);
  if (limited) return limited;

  try {
    await auth.api.signUpEmail({
      body: {
        name,
        email,
        password,
        phone,
        // Verification links land on a branded status page instead of the
        // Better Auth JSON endpoint.
        callbackURL: "/verify-email?verified=1",
      },
    });
  } catch (error) {
    if (isRateLimitError(error)) {
      return { ok: false, message: RATE_LIMIT_MESSAGE };
    }
    if (error instanceof APIError) {
      return { ok: false, message: error.message || "Registrasi gagal." };
    }
    return { ok: false, message: "Registrasi gagal. Coba lagi." };
  }

  // ── Role assignment is a server-side decision only. ──────────
  // `signUpEmail` always creates TENANT; escalate to OWNER here.
  if (role === "OWNER") {
    await prisma.user.update({
      where: { email },
      data: { role: "OWNER" },
    });
  }

  redirect(ROLE_HOME[role as Role]);
}

export async function loginAction(
  input: LoginInput,
  redirectTo?: string,
): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      message: "Data login tidak valid.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }

  const { email, password } = parsed.data;

  const limited = await checkLoginRateLimit();
  if (limited) return limited;

  // `signInEmail` returns the authenticated user. Reading the role from the
  // response is reliable — `getSession()` in the same request would still see
  // the *incoming* headers, before the new session cookie is set.
  let role: Role = "TENANT";

  try {
    const { user } = await auth.api.signInEmail({
      body: { email, password },
    });

    if (user.role === "ADMIN" || user.role === "OWNER" || user.role === "TENANT") {
      role = user.role;
    }
  } catch (error) {
    await recordLoginFailure();

    if (isRateLimitError(error)) {
      return { ok: false, message: RATE_LIMIT_MESSAGE };
    }
    if (error instanceof APIError) {
      return { ok: false, message: "Email atau password salah." };
    }
    return { ok: false, message: "Login gagal. Coba lagi." };
  }

  await clearLoginFailures();

  // Keep `redirect()` outside the try/catch: it throws NEXT_REDIRECT, which a
  // catch-all would swallow. A validated deep link wins over the role home.
  redirect(toSafeRedirectPath(redirectTo) ?? ROLE_HOME[role] ?? "/");
}

export async function logoutAction(): Promise<void> {
  await auth.api.signOut({ headers: await headers() });
  redirect("/login");
}

/**
 * Request a password-reset link.
 *
 * Always returns the same message for known and unknown emails so the form
 * cannot be used to enumerate accounts.
 */
export async function forgotPasswordAction(
  input: ForgotPasswordInput,
): Promise<ActionResult> {
  const parsed = forgotPasswordSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      message: "Data tidak valid.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }

  const limited = await consumeEmailBudget("forgot-password");
  if (limited) return limited;

  try {
    await auth.api.requestPasswordReset({
      body: {
        email: parsed.data.email,
        redirectTo: "/reset-password",
      },
    });
  } catch (error) {
    if (isRateLimitError(error)) {
      return { ok: false, message: RATE_LIMIT_MESSAGE };
    }
    // Unknown email and delivery failures intentionally look identical to the
    // requester; operators can inspect server logs.
    console.error("[auth] Password reset request failed", error);
  }

  return { ok: true };
}

/**
 * Consume a single-use reset token and set a new password.
 *
 * Better Auth revokes every existing session on success
 * (`revokeSessionsOnPasswordReset`), which closes the window for a stolen
 * session to survive a reset.
 */
export async function resetPasswordAction(
  input: ResetPasswordInput,
): Promise<ActionResult> {
  const parsed = resetPasswordSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      message: "Data tidak valid.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }

  const limited = await consumeActionBudget("reset-password", 10);
  if (limited) return limited;

  try {
    await auth.api.resetPassword({
      body: {
        newPassword: parsed.data.password,
        token: parsed.data.token,
      },
    });
  } catch (error) {
    if (isRateLimitError(error)) {
      return { ok: false, message: RATE_LIMIT_MESSAGE };
    }
    if (error instanceof APIError) {
      return {
        ok: false,
        message:
          "Tautan reset tidak valid atau sudah kedaluwarsa. Minta tautan baru.",
      };
    }
    return { ok: false, message: "Reset password gagal. Coba lagi." };
  }

  redirect("/login?reset=1");
}

/**
 * Send (or resend) the verification link.
 *
 * Like forgot-password, this is enumeration-safe: unknown and already-verified
 * addresses get the same response.
 */
export async function resendVerificationAction(
  input: ResendVerificationInput,
): Promise<ActionResult> {
  const parsed = resendVerificationSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      message: "Data tidak valid.",
      fieldErrors: fieldErrorsFrom(parsed.error),
    };
  }

  const limited = await consumeEmailBudget("resend-verification");
  if (limited) return limited;

  try {
    await auth.api.sendVerificationEmail({
      body: {
        email: parsed.data.email,
        callbackURL: "/verify-email?verified=1",
      },
    });
  } catch (error) {
    if (isRateLimitError(error)) {
      return { ok: false, message: RATE_LIMIT_MESSAGE };
    }
    console.error("[auth] Failed to resend verification email", error);
  }

  return { ok: true };
}
