import { z } from "zod";

/**
 * Server-side environment validation.
 *
 * Fails fast at boot so misconfiguration never reaches runtime as a
 * confusing `undefined` deep inside a query.
 *
 * NOTE: never import this module from a Client Component — it reads
 * secrets and will break the bundle.
 */
const serverSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),

  DATABASE_URL: z
    .string()
    .min(1, "DATABASE_URL is required")
    .startsWith("mysql://", "DATABASE_URL must be a MySQL connection string"),

  BETTER_AUTH_SECRET: z
    .string()
    .min(32, "BETTER_AUTH_SECRET must be at least 32 characters"),
  BETTER_AUTH_URL: z.url("BETTER_AUTH_URL must be a valid URL"),

  CRON_SECRET: z
    .string()
    .min(16, "CRON_SECRET must be at least 16 characters"),

  // Optional until Week 2 (object storage).
  STORAGE_PROVIDER: z.string().optional(),
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),

  EMAIL_FROM: z.string().optional(),
  EMAIL_API_KEY: z.string().optional(),
});

const clientSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.url("NEXT_PUBLIC_APP_URL must be a valid URL"),
});

function formatIssues(error: z.ZodError): string {
  return error.issues
    .map((issue) => `  • ${issue.path.join(".") || "(root)"}: ${issue.message}`)
    .join("\n");
}

const parsedServer = serverSchema.safeParse(process.env);

if (!parsedServer.success) {
  throw new Error(
    `❌ Invalid server environment variables:\n${formatIssues(parsedServer.error)}\n\n` +
      `Check your .env file against .env.example.`,
  );
}

const parsedClient = clientSchema.safeParse({
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
});

if (!parsedClient.success) {
  throw new Error(
    `❌ Invalid public environment variables:\n${formatIssues(parsedClient.error)}`,
  );
}

export const env = {
  ...parsedServer.data,
  ...parsedClient.data,
} as const;

export const isProduction = env.NODE_ENV === "production";
export const isDevelopment = env.NODE_ENV === "development";
