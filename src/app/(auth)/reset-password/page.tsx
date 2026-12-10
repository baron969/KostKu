import type { Metadata } from "next";
import Link from "next/link";

import { AuthShell } from "@/components/layouts/auth-shell";
import { ResetPasswordForm } from "@/modules/auth/components/reset-password-form";
import { Alert } from "@/components/ui/feedback";

export const metadata: Metadata = {
  title: "Reset Password",
};

export const instant = false;

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; error?: string }>;
}) {
  const { token, error } = await searchParams;

  if (!token || error) {
    return (
      <AuthShell
        title="Tautan tidak valid"
        description="Tautan reset password tidak lengkap atau sudah kedaluwarsa."
      >
        <div className="space-y-4">
          <Alert tone="danger" title="Minta tautan reset baru">
            Setiap tautan hanya dapat digunakan sekali dan berlaku selama 1 jam.
          </Alert>

          <p className="text-sm text-muted-foreground">
            <Link
              href="/forgot-password"
              className="font-medium text-terra-text underline underline-offset-4 hover:text-terra-text-hover"
            >
              Kirim tautan reset baru
            </Link>{" "}
            atau{" "}
            <Link
              href="/login"
              className="font-medium text-terra-text underline underline-offset-4 hover:text-terra-text-hover"
            >
              kembali ke halaman masuk
            </Link>
            .
          </p>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Buat password baru"
      description="Masukkan password baru untuk akun KostKU Anda."
    >
      <ResetPasswordForm token={token} />
    </AuthShell>
  );
}
