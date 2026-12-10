import type { Metadata } from "next";
import Link from "next/link";
import { CircleCheck } from "lucide-react";

import { AuthShell } from "@/components/layouts/auth-shell";
import { ResendVerificationForm } from "@/modules/auth/components/resend-verification-form";
import { Alert } from "@/components/ui/feedback";
import { getSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Verifikasi Email",
};

export const instant = false;

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ verified?: string; error?: string }>;
}) {
  const [{ verified, error }, session] = await Promise.all([
    searchParams,
    getSession(),
  ]);

  const isVerified = verified === "1" && !error;
  const sessionEmail = session?.user.email;
  const sessionVerified = session?.user.emailVerified === true;

  return (
    <AuthShell
      title={isVerified ? "Email terverifikasi" : "Verifikasi email"}
      description={
        isVerified
          ? "Terima kasih. Alamat email Anda sudah terverifikasi."
          : "Verifikasi alamat email agar akun KostKU Anda lengkap."
      }
    >
      {isVerified ? (
        <div className="space-y-4">
          <Alert
            tone="success"
            icon={<CircleCheck />}
            title="Verifikasi berhasil"
          >
            Anda dapat melanjutkan menggunakan KostKU.
          </Alert>

          <p className="text-center text-sm text-muted-foreground">
            <Link
              href={session ? "/dashboard" : "/login"}
              className="font-medium text-terra-text underline underline-offset-4 hover:text-terra-text-hover"
            >
              {session ? "Buka dashboard" : "Masuk ke akun"}
            </Link>
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {error ? (
            <Alert tone="danger" title="Verifikasi gagal">
              Tautan tidak valid atau sudah kedaluwarsa. Minta tautan baru di
              bawah ini.
            </Alert>
          ) : sessionVerified ? (
            <Alert
              tone="success"
              icon={<CircleCheck />}
              title="Email sudah terverifikasi"
            >
              Akun Anda sudah memiliki email terverifikasi.
            </Alert>
          ) : (
            <Alert tone="info" title="Belum menerima email?">
              Periksa folder spam terlebih dahulu, lalu minta tautan baru.
            </Alert>
          )}

          <ResendVerificationForm defaultEmail={sessionEmail} />

          <p className="text-center text-sm text-muted-foreground">
            <Link
              href="/login"
              className="font-medium text-terra-text underline underline-offset-4 hover:text-terra-text-hover"
            >
              Kembali ke halaman masuk
            </Link>
          </p>
        </div>
      )}
    </AuthShell>
  );
}
