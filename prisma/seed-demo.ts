/**
 * KostKU demo seed — development only.
 *
 * Creates one demo owner and four published properties so the landing page,
 * search, and detail pages can be exercised with real database rows. The
 * owner has no login account; it exists only to own the listings.
 *
 * Safe to run repeatedly (`npm run db:seed:demo`). It replaces the rooms,
 * images, facilities, and rules of these demo properties, but touches no other
 * records. Run `npm run db:seed` first so districts and facilities exist.
 */
import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../src/generated/prisma/client";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is not set. Copy .env.example to .env.");
}

const url = new URL(databaseUrl);

const prisma = new PrismaClient({
  adapter: new PrismaMariaDb({
    host: url.hostname,
    port: url.port ? Number(url.port) : 3306,
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.replace(/^\//, ""),
    connectionLimit: 5,
    timezone: "Z",
  }),
});

const DEMO_OWNER = {
  id: "demo0000-0000-4000-8000-000000000001",
  name: "Pemilik Demo KostKU",
  email: "demo.owner@kostku.local",
  phone: "081200000000",
} as const;

type DemoProperty = {
  name: string;
  slug: string;
  districtSlug: string;
  address: string;
  description: string;
  boardingType: "MALE" | "FEMALE" | "MIXED";
  images: string[];
  facilities: string[];
  rules: { title: string; description: string }[];
  rooms: {
    name: string;
    description: string;
    options: { durationMonths: number; price: number; dpAmount: number }[];
  }[];
};

const PROPERTIES: DemoProperty[] = [
  {
    name: "Kost Putri Cendana",
    slug: "kost-putri-cendana",
    districtSlug: "padang-utara",
    address: "Jl. Cendana No. 12, Ulak Karang",
    description:
      "Kost putri dengan kamar ber-AC dan kamar mandi dalam. Lokasi dekat kampus dan jalan utama Ulak Karang, cocok untuk mahasiswi atau pekerja yang ingin akses mudah ke pusat kota.",
    boardingType: "FEMALE",
    images: ["/demo/kost-cendana-1.svg", "/demo/kost-cendana-2.svg"],
    facilities: [
      "AC",
      "Kasur",
      "Lemari",
      "Meja Belajar",
      "Wi-Fi",
      "Kamar Mandi Dalam",
      "CCTV",
      "Parkir Motor",
    ],
    rules: [
      {
        title: "Tamu lawan jenis",
        description:
          "Tamu lawan jenis tidak diizinkan masuk ke area kamar. Pertemuan dapat dilakukan di ruang tamu.",
      },
      {
        title: "Jam malam",
        description:
          "Pintu utama dikunci pukul 23.00. Penghuni yang pulang lebih larut harap memberi kabar sebelumnya.",
      },
      {
        title: "Merokok",
        description: "Merokok hanya diperbolehkan di area terbuka yang ditentukan.",
      },
    ],
    rooms: [
      {
        name: "Kamar Standard",
        description: "Kasur single, lemari, meja belajar, dan Wi-Fi.",
        options: [
          { durationMonths: 1, price: 900000, dpAmount: 200000 },
          { durationMonths: 3, price: 2550000, dpAmount: 400000 },
          { durationMonths: 6, price: 4800000, dpAmount: 600000 },
        ],
      },
      {
        name: "Kamar AC",
        description: "Kamar dengan AC, kasur queen, dan kamar mandi dalam.",
        options: [
          { durationMonths: 1, price: 1250000, dpAmount: 300000 },
          { durationMonths: 6, price: 6900000, dpAmount: 800000 },
        ],
      },
    ],
  },
  {
    name: "Kost Putra Rantau",
    slug: "kost-putra-rantau",
    districtSlug: "padang-selatan",
    address: "Jl. Bandar Purus No. 48",
    description:
      "Kost putra sederhana di kawasan Bandar Purus dengan dapur bersama dan parkir motor. Dekat dengan pasar, rumah makan, dan jalur angkutan kota.",
    boardingType: "MALE",
    images: ["/demo/kost-rantau-1.svg"],
    facilities: [
      "Kasur",
      "Lemari",
      "Wi-Fi",
      "Kamar Mandi Dalam",
      "Parkir Motor",
      "Dapur Bersama",
    ],
    rules: [
      {
        title: "Tamu",
        description: "Tamu hanya diperbolehkan di ruang tamu dan tidak menginap.",
      },
      {
        title: "Jam malam",
        description: "Pintu pagar ditutup pukul 24.00.",
      },
    ],
    rooms: [
      {
        name: "Kamar Single",
        description: "Kasur single, lemari, dan kamar mandi dalam.",
        options: [
          { durationMonths: 1, price: 750000, dpAmount: 150000 },
          { durationMonths: 3, price: 2100000, dpAmount: 300000 },
        ],
      },
    ],
  },
  {
    name: "Kost Campur Koto Tangah",
    slug: "kost-campur-koto-tangah",
    districtSlug: "koto-tangah",
    address: "Jl. Adinegoro No. 21, Lubuk Buaya",
    description:
      "Kost campur dengan kamar luas dan parkir mobil. Akses langsung ke Jl. Adinegoro, dekat kampus, minimarket, dan fasilitas umum di Lubuk Buaya.",
    boardingType: "MIXED",
    images: ["/demo/kost-koto-tangah-1.svg"],
    facilities: [
      "AC",
      "Kasur",
      "Lemari",
      "Wi-Fi",
      "Parkir Mobil",
      "CCTV",
      "Laundry",
    ],
    rules: [
      {
        title: "Keluarga dan tamu",
        description:
          "Tamu keluarga diperbolehkan dengan pemberitahuan. Tamu tidak menginap tanpa izin pengelola.",
      },
      {
        title: "Hewan peliharaan",
        description: "Hewan peliharaan tidak diperbolehkan di area kost.",
      },
      {
        title: "Kebersihan",
        description:
          "Penghuni menjaga kebersihan kamar dan area bersama. Sampah dibuang ke tempat yang disediakan.",
      },
    ],
    rooms: [
      {
        name: "Kamar Deluxe",
        description: "Kamar luas dengan AC, kasur queen, dan meja kerja.",
        options: [
          { durationMonths: 1, price: 1100000, dpAmount: 250000 },
          { durationMonths: 3, price: 3150000, dpAmount: 450000 },
          { durationMonths: 6, price: 6000000, dpAmount: 700000 },
        ],
      },
    ],
  },
  {
    name: "Kost Putri Kuranji",
    slug: "kost-putri-kuranji",
    districtSlug: "kuranji",
    address: "Jl. Raya Kuranji No. 7",
    description:
      "Kost putri dengan air panas dan area parkir motor. Berada di jalur Raya Kuranji, dekat kampus dan warung makan, dengan suasana yang lebih tenang dari pusat kota.",
    boardingType: "FEMALE",
    images: ["/demo/kost-kuranji-1.svg"],
    facilities: [
      "Kasur",
      "Lemari",
      "Meja Belajar",
      "Wi-Fi",
      "Kamar Mandi Dalam",
      "Air Panas",
      "Parkir Motor",
    ],
    rules: [
      {
        title: "Tamu",
        description: "Tamu hanya diperbolehkan di ruang tamu sampai pukul 21.00.",
      },
      {
        title: "Kebersihan",
        description: "Area bersama dibersihkan bergiliran setiap akhir pekan.",
      },
    ],
    rooms: [
      {
        name: "Kamar Standard",
        description: "Kasur single, lemari, meja belajar, dan air panas.",
        options: [
          { durationMonths: 1, price: 850000, dpAmount: 150000 },
          { durationMonths: 3, price: 2400000, dpAmount: 300000 },
        ],
      },
    ],
  },
];

async function main() {
  console.log("→ Seeding demo owner…");

  const owner = await prisma.user.upsert({
    where: { email: DEMO_OWNER.email },
    update: {
      name: DEMO_OWNER.name,
      phone: DEMO_OWNER.phone,
      role: "OWNER",
      status: "ACTIVE",
    },
    create: {
      id: DEMO_OWNER.id,
      name: DEMO_OWNER.name,
      email: DEMO_OWNER.email,
      phone: DEMO_OWNER.phone,
      role: "OWNER",
      status: "ACTIVE",
    },
  });

  const districts = await prisma.district.findMany({
    where: { slug: { in: PROPERTIES.map((item) => item.districtSlug) } },
    select: { id: true, slug: true },
  });
  const districtBySlug = new Map(districts.map((item) => [item.slug, item.id]));

  const facilityNames = [...new Set(PROPERTIES.flatMap((item) => item.facilities))];
  const facilities = await prisma.facility.findMany({
    where: { name: { in: facilityNames } },
    select: { id: true, name: true },
  });
  const facilityByName = new Map(facilities.map((item) => [item.name, item.id]));

  if (districtBySlug.size !== new Set(PROPERTIES.map((item) => item.districtSlug)).size) {
    throw new Error(
      "Some demo districts are missing. Run `npm run db:seed` before the demo seed.",
    );
  }

  if (facilityByName.size !== facilityNames.length) {
    const missing = facilityNames.filter((name) => !facilityByName.has(name));
    throw new Error(
      `Missing facilities: ${missing.join(", ")}. Run \`npm run db:seed\` first.`,
    );
  }

  for (const data of PROPERTIES) {
    const districtId = districtBySlug.get(data.districtSlug);
    if (!districtId) throw new Error(`Unknown district: ${data.districtSlug}`);

    const property = await prisma.property.upsert({
      where: { slug: data.slug },
      update: {
        name: data.name,
        description: data.description,
        address: data.address,
        boardingType: data.boardingType,
        status: "PUBLISHED",
        ownerId: owner.id,
        districtId,
      },
      create: {
        name: data.name,
        slug: data.slug,
        description: data.description,
        address: data.address,
        boardingType: data.boardingType,
        status: "PUBLISHED",
        ownerId: owner.id,
        districtId,
      },
    });

    const rooms = await prisma.room.findMany({
      where: { propertyId: property.id },
      select: { id: true },
    });
    const roomIds = rooms.map((room) => room.id);

    if (roomIds.length > 0) {
      await prisma.rentalOption.deleteMany({
        where: { roomId: { in: roomIds } },
      });
      await prisma.roomUnit.deleteMany({ where: { roomId: { in: roomIds } } });
      await prisma.room.deleteMany({ where: { id: { in: roomIds } } });
    }

    await prisma.propertyImage.deleteMany({
      where: { propertyId: property.id },
    });
    await prisma.propertyFacility.deleteMany({
      where: { propertyId: property.id },
    });
    await prisma.propertyRule.deleteMany({
      where: { propertyId: property.id },
    });

    await prisma.propertyImage.createMany({
      data: data.images.map((imageUrl, index) => ({
        propertyId: property.id,
        imageUrl,
        sortOrder: index,
      })),
    });

    await prisma.propertyFacility.createMany({
      data: data.facilities.map((name) => ({
        propertyId: property.id,
        facilityId: facilityByName.get(name)!,
      })),
    });

    await prisma.propertyRule.createMany({
      data: data.rules.map((rule) => ({
        propertyId: property.id,
        title: rule.title,
        description: rule.description,
      })),
    });

    for (const room of data.rooms) {
      await prisma.room.create({
        data: {
          propertyId: property.id,
          name: room.name,
          description: room.description,
          rentalOptions: {
            create: room.options.map((option) => ({
              durationMonths: option.durationMonths,
              price: option.price,
              dpAmount: option.dpAmount,
            })),
          },
        },
      });
    }

    console.log(`  ✓ ${data.name}`);
  }

  console.log(`\nDemo seed complete: ${PROPERTIES.length} published properties.`);
  console.log("The demo owner has no login account; it only owns the listings.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
