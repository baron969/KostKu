"use client";

import Link from "next/link";

/**
 * Root error boundary.
 *
 * This file replaces the root layout while active, so it must render its own
 * `<html>`/`<body>` and cannot rely on `globals.css` or the design tokens being
 * loaded. Styles are therefore inline on purpose — a second failure in the
 * stylesheet must not make the recovery screen unreadable.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="id">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#efe9df",
          color: "#18324c",
          fontFamily:
            "system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif",
          padding: "1.5rem",
        }}
      >
          <main
            id="main-content"
            style={{
              width: "100%",
              maxWidth: "32rem",
              border: "1px solid rgba(24, 50, 76, 0.08)",
              borderRadius: "1rem",
              backgroundColor: "#fdfbf7",
              padding: "2rem",
              textAlign: "center",
            }}
          >
            <p
              style={{
                margin: 0,
                fontSize: "0.875rem",
                fontWeight: 600,
                color: "#18324c",
                letterSpacing: "-0.01em",
              }}
            >
              KostKU
            </p>

            <h1
              role="alert"
              style={{
                margin: "1rem 0 0",
                fontSize: "1.5rem",
                lineHeight: 1.25,
                fontWeight: 500,
                letterSpacing: "-0.02em",
              }}
            >
              Terjadi kesalahan
            </h1>

            <p
              style={{
                margin: "0.5rem 0 0",
                fontSize: "0.875rem",
                lineHeight: 1.6,
                color: "#5e554a",
              }}
            >
              Aplikasi gagal memuat halaman ini. Silakan coba lagi. Jika masalah
              berlanjut, hubungi tim KostKU.
            </p>

            {error.digest ? (
              <p
                style={{
                  margin: "0.5rem 0 0",
                  fontSize: "0.75rem",
                  color: "#5e554a",
                }}
              >
                Kode kesalahan: {error.digest}
              </p>
            ) : null}

            <div
              style={{
                marginTop: "1.5rem",
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "center",
                gap: "0.5rem",
              }}
            >
              <button
                type="button"
                onClick={reset}
                style={{
                  minHeight: "2.5rem",
                  border: "1px solid transparent",
                  borderRadius: "0.5rem",
                  backgroundColor: "#18324c",
                  padding: "0 1rem",
                  color: "#fbf8f2",
                  fontSize: "0.875rem",
                  fontWeight: 500,
                  cursor: "pointer",
                }}
              >
                Coba lagi
              </button>

              <Link
                href="/"
                style={{
                  display: "inline-flex",
                  minHeight: "2.5rem",
                  alignItems: "center",
                  border: "1px solid #8a8175",
                  borderRadius: "0.5rem",
                  backgroundColor: "#fdfbf7",
                  padding: "0 1rem",
                  color: "#18324c",
                  fontSize: "0.875rem",
                  fontWeight: 500,
                  textDecoration: "none",
                }}
              >
                Kembali ke beranda
              </Link>
            </div>
          </main>
      </body>
    </html>
  );
}
