import type { Metadata, Viewport } from "next";
import { Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";

import { env } from "@/lib/env";
import { SITE } from "@/lib/site";
import "./globals.css";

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
