/**
 * KostKU seed — master data.
 *
 * Idempotent: safe to run repeatedly (`prisma db seed`).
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

/** 11 kecamatan di Kota Padang, Sumatera Barat. */
const DISTRICTS = [
  { name: "Padang Selatan", slug: "padang-selatan" },
  { name: "Padang Timur", slug: "padang-timur" },
  { name: "Padang Barat", slug: "padang-barat" },
  { name: "Padang Utara", slug: "padang-utara" },
  { name: "Nanggalo", slug: "nanggalo" },
  { name: "Kuranji", slug: "kuranji" },
  { name: "Lubuk Begalung", slug: "lubuk-begalung" },
  { name: "Lubuk Kilangan", slug: "lubuk-kilangan" },
  { name: "Pauh", slug: "pauh" },
  { name: "Bungus Teluk Kabung", slug: "bungus-teluk-kabung" },
  { name: "Koto Tangah", slug: "koto-tangah" },
] as const;

const FACILITIES = [
  { name: "Kamar Mandi Dalam", icon: "bath", category: "Kamar" },
  { name: "AC", icon: "snowflake", category: "Kamar" },
  { name: "Kasur", icon: "bed", category: "Kamar" },
  { name: "Lemari", icon: "archive", category: "Kamar" },
  { name: "Meja Belajar", icon: "desk", category: "Kamar" },
  { name: "Wi-Fi", icon: "wifi", category: "Umum" },
  { name: "Dapur Bersama", icon: "utensils", category: "Umum" },
  { name: "Ruang Tamu", icon: "sofa", category: "Umum" },
  { name: "Parkir Motor", icon: "bike", category: "Umum" },
  { name: "Parkir Mobil", icon: "car", category: "Umum" },
  { name: "CCTV", icon: "camera", category: "Keamanan" },
  { name: "Air Panas", icon: "droplet", category: "Kamar" },
  { name: "Listrik Token", icon: "zap", category: "Umum" },
  { name: "Laundry", icon: "shirt", category: "Layanan" },
] as const;

async function main() {
  console.log("→ Seeding districts…");

  for (const district of DISTRICTS) {
    await prisma.district.upsert({
      where: { slug: district.slug },
      update: { name: district.name },
      create: { name: district.name, slug: district.slug },
    });
  }

  console.log(`  ✓ ${DISTRICTS.length} districts`);

  console.log("→ Seeding facilities…");

  for (const facility of FACILITIES) {
    await prisma.facility.upsert({
      where: { name: facility.name },
      update: { icon: facility.icon, category: facility.category },
      create: {
        name: facility.name,
        icon: facility.icon,
        category: facility.category,
      },
    });
  }

  console.log(`  ✓ ${FACILITIES.length} facilities`);
  console.log("\n✅ Seed complete.");
}

main()
  .catch((error) => {
    console.error("\n❌ Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
