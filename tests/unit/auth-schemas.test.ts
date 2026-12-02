import { describe, expect, it } from "vitest";

import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resendVerificationSchema,
  resetPasswordSchema,
} from "@/modules/auth/schemas/auth.schema";

const validRegistration = {
  name: "Budi Santoso",
  email: "Budi@Example.com",
  phone: "081234567890",
  password: "rahasia123",
  confirmPassword: "rahasia123",
  role: "TENANT" as const,
};

describe("auth schemas", () => {
  it("accepts a valid registration and normalises the email", () => {
    const result = registerSchema.parse(validRegistration);

    expect(result.email).toBe("budi@example.com");
    expect(result.role).toBe("TENANT");
  });

  it("rejects an ADMIN role from client input", () => {
    const result = registerSchema.safeParse({
      ...validRegistration,
      role: "ADMIN",
    });

    expect(result.success).toBe(false);
  });

  it("rejects mismatched password confirmation", () => {
    const result = registerSchema.safeParse({
      ...validRegistration,
      confirmPassword: "beda12345",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.path).toEqual(["confirmPassword"]);
    }
  });

  it("rejects weak passwords", () => {
    expect(
      registerSchema.safeParse({
        ...validRegistration,
        password: "pendek",
        confirmPassword: "pendek",
      }).success,
    ).toBe(false);

    expect(
      resetPasswordSchema.safeParse({
        token: "abc",
        password: "pendek",
        confirmPassword: "pendek",
      }).success,
    ).toBe(false);
  });

  it("normalises login email and requires a password", () => {
    expect(loginSchema.parse({ email: "A@B.COM", password: "x" }).email).toBe(
      "a@b.com",
    );
    expect(loginSchema.safeParse({ email: "a@b.com", password: "" }).success).toBe(
      false,
    );
  });

  it("validates forgot-password and resend-verification email input", () => {
    expect(forgotPasswordSchema.safeParse({ email: "bukan-email" }).success).toBe(
      false,
    );
    expect(
      resendVerificationSchema.parse({ email: " User@Example.com " }).email,
    ).toBe("user@example.com");
  });

  it("requires a token for password reset", () => {
    const result = resetPasswordSchema.safeParse({
      token: "",
      password: "rahasia123",
      confirmPassword: "rahasia123",
    });

    expect(result.success).toBe(false);
  });
});
