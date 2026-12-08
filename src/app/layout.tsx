import type { Metadata, Viewport } from "next";
import { Geist_Mono, Instrument_Sans, Newsreader } from "next/font/google";

import { env } from "@/lib/env";
import { SITE } from "@/lib/site";
import "./globals.css";

// Instrument Sans carries the interface; Newsreader is reserved for hero and
// editorial headlines (design.md §5.1). Both are exposed as CSS variables so
// `--font-sans` and `--font-display` can reference them.
const instrumentSans = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
  display: "swap",
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_APP_URL),
  title: {
    default: "KostKU — Katalog Kost Kota Padang",
    template: "%s | KostKU",
  },
  description: SITE.description,
  applicationName: SITE.name,
  category: "travel",
  openGraph: {
    locale: "id_ID",
    type: "website",
    siteName: SITE.name,
    url: "/",
    title: "KostKU — Katalog Kost Kota Padang",
    description: SITE.description,
    images: [
      {
        url: "/og/kostku-og.png",
        width: 1200,
        height: 630,
        alt: "KostKU — Katalog Kost Kota Padang",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "KostKU — Katalog Kost Kota Padang",
    description: SITE.description,
    images: ["/og/kostku-og.png"],
  },
};

export const viewport: Viewport = {
  // Matches --background so mobile browser chrome blends into the page.
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#efe9df" },
    { media: "(prefers-color-scheme: dark)", color: "#161513" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${instrumentSans.variable} ${newsreader.variable} ${geistMono.variable} h-full antialiased`}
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
