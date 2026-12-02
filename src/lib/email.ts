import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { env, isProduction } from "@/lib/env";

type EmailPayload = {
  to: string;
  subject: string;
  text: string;
  html?: string;
  /** Extra fields kept in the development outbox for testing/debugging. */
  meta?: Record<string, string>;
};

type EmailTemplate = {
  subject: string;
  text: string;
  html: string;
};

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/**
 * Send an email through Resend when configured.
 *
 * In development (and when no API key is present) messages are written to
 * `tmp/email-outbox/*.json` instead. That keeps the reset/verification flow
 * testable without pretending an email was delivered. Production must
 * configure `EMAIL_API_KEY` + `EMAIL_FROM`; otherwise this throws.
 */
export async function sendEmail(payload: EmailPayload): Promise<void> {
  const apiKey = env.EMAIL_API_KEY?.trim();
  const from = env.EMAIL_FROM?.trim();

  if (!apiKey || !from) {
    if (isProduction) {
      throw new Error(
        "Email is not configured. Set EMAIL_API_KEY and EMAIL_FROM before using password reset or email verification.",
      );
    }

    const outbox = path.join(process.cwd(), "tmp", "email-outbox");
    await mkdir(outbox, { recursive: true });

    const id = `${Date.now()}-${randomUUID()}`;
    const file = path.join(outbox, `${id}.json`);

    await writeFile(
      file,
      JSON.stringify(
        {
          from: "KostKU <dev@kostku.local>",
          ...payload,
          createdAt: new Date().toISOString(),
        },
        null,
        2,
      ),
      "utf8",
    );

    console.info(
      `[email:dev] ${payload.subject} -> ${payload.to} (${path.relative(process.cwd(), file)})`,
    );
    return;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [payload.to],
      subject: payload.subject,
      text: payload.text,
      ...(payload.html ? { html: payload.html } : {}),
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `Failed to send email (${response.status}): ${detail.slice(0, 300)}`,
    );
  }
}

export function passwordResetEmail({
  name,
  url,
}: {
  name: string;
  url: string;
}): EmailTemplate {
  const safeName = escapeHtml(name);
  const safeUrl = escapeHtml(url);

  return {
    subject: "Atur ulang kata sandi KostKU",
    text: [
      `Halo ${name},`,
      "",
      "Kami menerima permintaan untuk mengatur ulang kata sandi akun KostKU Anda.",
      "Buka tautan berikut untuk membuat kata sandi baru:",
      "",
      url,
      "",
      "Tautan ini berlaku selama 1 jam dan hanya dapat digunakan sekali.",
      "Jika Anda tidak meminta perubahan kata sandi, abaikan email ini.",
      "",
      "— Tim KostKU",
    ].join("\n"),
    html: `
      <div style="font-family:system-ui,-apple-system,'Segoe UI',sans-serif;line-height:1.6;color:#17211f;max-width:560px;margin:0 auto">
        <h1 style="font-size:20px;margin:0 0 16px">Atur ulang kata sandi KostKU</h1>
        <p>Halo ${safeName},</p>
        <p>Kami menerima permintaan untuk mengatur ulang kata sandi akun KostKU Anda.</p>
        <p><a href="${safeUrl}" style="display:inline-block;background:#0f766e;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">Buat kata sandi baru</a></p>
        <p style="font-size:13px;color:#52605c">Tautan ini berlaku selama 1 jam dan hanya dapat digunakan sekali. Jika Anda tidak meminta perubahan kata sandi, abaikan email ini.</p>
        <p style="font-size:13px;color:#52605c">— Tim KostKU</p>
      </div>
    `.trim(),
  };
}

export function verificationEmail({
  name,
  url,
}: {
  name: string;
  url: string;
}): EmailTemplate {
  const safeName = escapeHtml(name);
  const safeUrl = escapeHtml(url);

  return {
    subject: "Verifikasi email KostKU",
    text: [
      `Halo ${name},`,
      "",
      "Terima kasih sudah mendaftar di KostKU.",
      "Verifikasi alamat email Anda dengan membuka tautan berikut:",
      "",
      url,
      "",
      "Tautan ini berlaku selama 24 jam.",
      "Jika Anda tidak membuat akun KostKU, abaikan email ini.",
      "",
      "— Tim KostKU",
    ].join("\n"),
    html: `
      <div style="font-family:system-ui,-apple-system,'Segoe UI',sans-serif;line-height:1.6;color:#17211f;max-width:560px;margin:0 auto">
        <h1 style="font-size:20px;margin:0 0 16px">Verifikasi email KostKU</h1>
        <p>Halo ${safeName},</p>
        <p>Terima kasih sudah mendaftar di KostKU. Verifikasi alamat email Anda dengan menekan tombol berikut.</p>
        <p><a href="${safeUrl}" style="display:inline-block;background:#0f766e;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">Verifikasi email</a></p>
        <p style="font-size:13px;color:#52605c">Tautan ini berlaku selama 24 jam. Jika Anda tidak membuat akun KostKU, abaikan email ini.</p>
        <p style="font-size:13px;color:#52605c">— Tim KostKU</p>
      </div>
    `.trim(),
  };
}
