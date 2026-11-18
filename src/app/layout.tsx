import type { Metadata, Viewport } from "next";
import { Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";

import "./globals.css";

/**
 * Plus Jakarta Sans for UI text: commissioned for Jakarta's civic identity,
 * and its tall x-height keeps small Indonesian copy legible at 12–14px.
 * Geist Mono is retained for tabular figures and codes only.
 */
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "KostKU — Marketplace Kost Kota Padang",
    template: "%s | KostKU",
  },
  description:
    "Temukan kost terbaik di Kota Padang. Cari berdasarkan kecamatan, harga, fasilitas, dan ketersediaan kamar.",
  applicationName: "KostKU",
  openGraph: {
    locale: "id_ID",
    type: "website",
    siteName: "KostKU",
  },
};

export const viewport: Viewport = {
  // Matches --background so mobile browser chrome blends into the page.
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8faf9" },
    { media: "(prefers-color-scheme: dark)", color: "#0e1513" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${jakarta.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col bg-background font-sans text-foreground">
        <a href="#main-content" className="skip-link">
          Lewati ke konten utama
        </a>
        {children}
      </body>
    </html>
  );
}
