import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@/generated/prisma/client";

import { env } from "@/lib/env";

/**
 * Prisma 7 requires an explicit driver adapter for SQL providers.
 * MySQL/MariaDB → @prisma/adapter-mariadb (backed by the `mariadb` driver).
 *
 * A single instance is reused across hot reloads in development so that
 * we do not exhaust the MySQL connection pool.
 */
const createPrismaClient = () => {
  // Importing `env` validates every required variable at boot, so a missing
  // DATABASE_URL fails here with the full list of problems instead of an
  // opaque driver error later.
  const url = new URL(env.DATABASE_URL);

  const adapter = new PrismaMariaDb({
    host: url.hostname,
    port: url.port ? Number(url.port) : 3306,
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.replace(/^\//, ""),
    connectionLimit: 10,
    // Keep stored timestamps unambiguous: MySQL session runs in UTC,
    // presentation layer converts to Asia/Jakarta.
    timezone: "Z",
  });

  return new PrismaClient({
    adapter,
    log: env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });
};

const globalForPrisma = globalThis as unknown as {
  prisma: ReturnType<typeof createPrismaClient> | undefined;
};

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
