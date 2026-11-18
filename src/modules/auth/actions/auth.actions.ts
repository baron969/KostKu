"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { APIError } from "better-auth/api";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ROLE_HOME, type Role } from "@/lib/permissions";
import { toSafeRedirectPath } from "@/lib/safe-redirect";
import {
  loginSchema,
  registerSchema,
  type LoginInput,
  type RegisterInput,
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

  try {
    await auth.api.signUpEmail({
      body: { name, email, password, phone },
    });
  } catch (error) {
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
    if (error instanceof APIError) {
      return { ok: false, message: "Email atau password salah." };
    }
    return { ok: false, message: "Login gagal. Coba lagi." };
  }

  // Keep `redirect()` outside the try/catch: it throws NEXT_REDIRECT, which a
  // catch-all would swallow. A validated deep link wins over the role home.
  redirect(toSafeRedirectPath(redirectTo) ?? ROLE_HOME[role] ?? "/");
}

export async function logoutAction(): Promise<void> {
  await auth.api.signOut({ headers: await headers() });
  redirect("/login");
}
