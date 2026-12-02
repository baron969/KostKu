import type { MetadataRoute } from "next";
import { connection } from "next/server";

import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";

/**
 * Sitemap.
 *
 * `connection()` keeps the route request-time: the Prisma adapter reads the
 * clock while acquiring a connection, which would otherwise trip
 * `cacheComponents` during prerendering.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const base = env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/search`, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/tentang`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/cara-kerja`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/faq`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/kontak`, changeFrequency: "yearly", priority: 0.4 },
    {
      url: `${base}/kebijakan-privasi`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${base}/syarat-ketentuan`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const properties = await prisma.property.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { updatedAt: "desc" },
    select: { slug: true, updatedAt: true },
  });

  const propertyRoutes: MetadataRoute.Sitemap = properties.map((property) => ({
    url: `${base}/kost/${property.slug}`,
    lastModified: property.updatedAt,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...propertyRoutes];
}
