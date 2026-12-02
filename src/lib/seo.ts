import type { Metadata } from "next";

import { SITE } from "./site";

/**
 * Build the metadata block for a public page.
 *
 * `metadataBase` lives in the root layout, so `path` can stay relative. Every
 * public page gets a canonical URL, Open Graph fields, and a Twitter card from
 * the same source — no page can accidentally ship without them.
 */
export function publicPageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
  image,
}: {
  title: string;
  description: string;
  /** Root-relative path, e.g. `/tentang`. */
  path: string;
  /** Use `title` as-is instead of applying the root `%s | KostKU` template. */
  absoluteTitle?: boolean;
  image?: { url: string; alt: string };
}): Metadata {
  const ogImage = image ?? {
    url: "/og/kostku-og.png",
    alt: "KostKU — Katalog Kost Kota Padang",
    width: 1200,
    height: 630,
  };

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "id_ID",
      siteName: SITE.name,
      url: path,
      title,
      description,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage.url],
    },
  };
}
