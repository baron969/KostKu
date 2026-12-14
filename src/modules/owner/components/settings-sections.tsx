"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { CircleAlert, CircleCheck, ShieldCheck } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Alert } from "@/components/ui/feedback";
import { Input } from "@/components/ui/input";
import {
  setNotificationPreferenceAction,
  setShowWhatsAppContactAction,
} from "@/modules/owner/actions/settings.actions";

type FieldErrors = Partial<
  Record<"currentPassword" | "newPassword" | "confirmPassword", string>
>;

export function ChangePasswordForm() {
  const [pending, startTransition] = useTransition();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setSuccess(false);
    setFormError(null);

    const nextErrors: FieldErrors = {};
    if (!currentPassword) {
      nextErrors.currentPassword = "Password saat ini wajib diisi";
    }
    if (newPassword.length < 8) {
      nextErrors.newPassword = "Password baru minimal 8 karakter";
    } else if (newPassword.length > 128) {
      nextErrors.newPassword = "Password baru maksimal 128 karakter";
    }
    if (confirmPassword !== newPassword) {
      nextErrors.confirmPassword = "Konfirmasi password tidak sama";
    }
    if (
      !nextErrors.newPassword &&
      currentPassword &&
      newPassword === currentPassword
    ) {
      nextErrors.newPassword =
        "Password baru harus berbeda dari password saat ini";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    startTransition(async () => {
      const { error } = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      });

      if (error) {
        setFormError(
          error.status === 400 || error.status === 401
            ? "Password saat ini salah. Periksa kembali lalu coba lagi."
            : "Gagal mengubah password. Coba lagi beberapa saat.",
        );
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSuccess(true);
    });
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      {formError ? (
        <Alert tone="danger" icon={<CircleAlert strokeWidth={1.5} />}>
          {formError}
        </Alert>
      ) : null}
      {success ? (
        <Alert tone="success" icon={<CircleCheck strokeWidth={1.5} />}>
          Password berhasil diubah. Sesi lain telah dikeluarkan dan Anda
          menerima notifikasi keamanan di pusat notifikasi.
        </Alert>
      ) : null}

      <Field label="Password saat ini" error={errors.currentPassword} required>
        {(fieldProps) => (
          <Input
            {...fieldProps}
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
          />
        )}
      </Field>
      <Field
        label="Password baru"
        error={errors.newPassword}
        hint="Minimal 8 karakter."
        required
      >
        {(fieldProps) => (
          <Input
            {...fieldProps}
            name="newPassword"
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
          />
        )}
      </Field>
      <Field
        label="Konfirmasi password baru"
        error={errors.confirmPassword}
        required
      >
        {(fieldProps) => (
          <Input
            {...fieldProps}
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
          />
        )}
      </Field>

      <Button type="submit" isLoading={pending} loadingLabel="Menyimpan">
        Ubah password
      </Button>
    </form>
  );
}

export function NotificationPreferenceToggle({
  type,
  label,
  description,
  initialEnabled,
}: {
  type: string;
  label: string;
  description: string;
  initialEnabled: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [enabled, setEnabled] = useState(initialEnabled);
  const [feedback, setFeedback] = useState<string | null>(null);

  const toggle = (next: boolean) => {
    setEnabled(next);
    setFeedback(null);
    startTransition(async () => {
      const result = await setNotificationPreferenceAction(type, next);
      setFeedback(result.message);
      if (result.ok) {
        router.refresh();
      } else {
        setEnabled(!next);
      }
    });
  };

  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
        {feedback ? (
          <p role="status" className="mt-1 text-xs text-muted-foreground">
            {feedback}
          </p>
        ) : null}
      </div>
      <label className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2">
        <span className="sr-only">{label}</span>
        <input
          type="checkbox"
          checked={enabled}
          disabled={pending}
          onChange={(event) => toggle(event.target.checked)}
          className="size-5 cursor-pointer accent-terra disabled:cursor-not-allowed"
        />
        <span aria-hidden="true" className="text-sm text-muted-foreground">
          {enabled ? "Aktif" : "Mati"}
        </span>
      </label>
    </div>
  );
}

export function SecurityNotificationRow() {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-1.5 text-sm font-medium text-foreground">
          <ShieldCheck
            strokeWidth={1.5}
            aria-hidden="true"
            className="size-4 text-success-foreground"
          />
          Keamanan akun
        </p>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Pemberitahuan password diubah selalu aktif dan tidak dapat
          dimatikan, agar perubahan kredensial selalu terdeteksi.
        </p>
      </div>
      <span className="inline-flex min-h-11 shrink-0 items-center text-sm text-muted-foreground">
        Selalu aktif
      </span>
    </div>
  );
}

export function WhatsAppPrivacyToggle({
  initialEnabled,
  phoneKnown,
}: {
  initialEnabled: boolean;
  phoneKnown: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [enabled, setEnabled] = useState(initialEnabled);
  const [feedback, setFeedback] = useState<string | null>(null);

  const toggle = (next: boolean) => {
    setEnabled(next);
    setFeedback(null);
    startTransition(async () => {
      const result = await setShowWhatsAppContactAction(next);
      setFeedback(result.message);
      if (result.ok) {
        router.refresh();
      } else {
        setEnabled(!next);
      }
    });
  };

  return (
    <div className="space-y-2">
      <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4">
        <span className="min-w-0">
          <span className="block text-sm font-medium text-foreground">
            Tombol WhatsApp di halaman kost
          </span>
          <span className="mt-0.5 block text-sm text-muted-foreground">
            Nomor telepon tidak pernah ditampilkan sebagai teks. Bila aktif
            dan nomor Anda valid, pencari hanya melihat tombol untuk
            menghubungi Anda lewat WhatsApp.
          </span>
        </span>
        <input
          type="checkbox"
          checked={enabled}
          disabled={pending}
          onChange={(event) => toggle(event.target.checked)}
          className="size-5 shrink-0 cursor-pointer accent-terra disabled:cursor-not-allowed"
          aria-label="Tombol WhatsApp di halaman kost"
        />
      </label>
      {feedback ? (
        <p role="status" className="text-xs text-muted-foreground">
          {feedback}
        </p>
      ) : null}
      {enabled && !phoneKnown ? (
        <p className="text-xs text-warning-foreground">
          Anda belum mengisi nomor telepon di Profil, jadi tombol ini belum
          akan muncul sampai nomor terisi dan valid.
        </p>
      ) : null}
    </div>
  );
}
