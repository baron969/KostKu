import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { Check } from "lucide-react";

import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/layouts/public-shell";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/feedback";

async function PropertyDetail({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;

  const property = await prisma.property.findUnique({
    where: { slug },
    select: {
      name: true,
      description: true,
      address: true,
      boardingType: true,
      status: true,
      district: { select: { name: true } },
      images: { orderBy: { sortOrder: "asc" }, select: { imageUrl: true } },
      facilities: {
        select: { facility: { select: { name: true } } },
      },
      rules: {
        where: { isActive: true },
        select: { title: true, description: true },
      },
      rooms: {
        select: {
          id: true,
          name: true,
          description: true,
          rentalOptions: {
            where: { isActive: true },
            orderBy: { durationMonths: "asc" },
            select: { durationMonths: true, price: true, dpAmount: true },
          },
        },
      },
    },
  });

  if (!property || property.status !== "PUBLISHED") {
    notFound();
  }

  const boardingLabel: Record<string, string> = {
    MALE: "Kost Putra",
    FEMALE: "Kost Putri",
    MIXED: "Kost Campur",
  };

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span>{property.district.name}</span>
          <span aria-hidden="true">·</span>
          <Badge tone="primary">
            {boardingLabel[property.boardingType] ?? property.boardingType}
          </Badge>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {property.name}
        </h1>
        <p className="text-sm text-muted-foreground">{property.address}</p>
      </header>

      <div className="aspect-video w-full rounded-lg border border-border bg-surface-muted" />

      <section aria-labelledby="deskripsi">
        <h2
          id="deskripsi"
          className="mb-2 text-lg font-semibold tracking-tight text-foreground"
        >
          Deskripsi
        </h2>
        <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
          {property.description}
        </p>
      </section>

      {property.facilities.length > 0 ? (
        <section aria-labelledby="fasilitas">
          <h2
            id="fasilitas"
            className="mb-3 text-lg font-semibold tracking-tight text-foreground"
          >
            Fasilitas
          </h2>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {property.facilities.map(({ facility }) => (
              <li
                key={facility.name}
                className="flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 text-sm"
              >
                <Check
                  className="size-4 shrink-0 text-success-foreground"
                  aria-hidden="true"
                />
                <span className="truncate">{facility.name}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {property.rules.length > 0 ? (
        <section aria-labelledby="aturan">
          <h2
            id="aturan"
            className="mb-3 text-lg font-semibold tracking-tight text-foreground"
          >
            Aturan Kost
          </h2>
          <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
            {property.rules.map((rule) => (
              <li key={rule.title} className="px-4 py-3 text-sm">
                <p className="font-medium text-foreground">{rule.title}</p>
                <p className="mt-0.5 text-muted-foreground">{rule.description}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="kamar">
        <h2
          id="kamar"
          className="mb-3 text-lg font-semibold tracking-tight text-foreground"
        >
          Kamar &amp; Harga
        </h2>
        {property.rooms.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Belum ada kamar yang terdaftar.
          </p>
        ) : (
          <ul className="space-y-3">
            {property.rooms.map((room) => (
              <li
                key={room.id}
                className="rounded-lg border border-border bg-surface p-4"
              >
                <p className="font-semibold text-foreground">{room.name}</p>
                {room.description ? (
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {room.description}
                  </p>
                ) : null}
                {room.rentalOptions.length > 0 ? (
                  <dl className="mt-3 divide-y divide-border border-t border-border">
                    {room.rentalOptions.map((option) => (
                      <div
                        key={option.durationMonths}
                        className="flex items-baseline justify-between gap-3 py-2 text-sm"
                      >
                        <dt className="text-muted-foreground">
                          {option.durationMonths} bulan
                        </dt>
                        <dd className="font-medium tabular-nums text-foreground">
                          Rp{Number(option.price).toLocaleString("id-ID")}
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p className="mt-2 text-sm text-muted-foreground">
                    Harga belum tersedia.
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div role="status" aria-busy="true" className="space-y-6">
      <span className="sr-only">Memuat detail kost</span>
      <Skeleton className="h-4 w-40" />
      <Skeleton className="h-8 w-2/3" />
      <Skeleton className="aspect-video w-full" />
      <div className="space-y-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-4/6" />
      </div>
    </div>
  );
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <PublicShell width="prose">
      {/* `params` is runtime data — resolve it inside Suspense. */}
      <Suspense fallback={<DetailSkeleton />}>
        <PropertyDetail params={params} />
      </Suspense>
    </PublicShell>
  );
}
