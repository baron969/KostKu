import { createHash } from "node:crypto";
import { headers } from "next/headers";

/**
 * Derive a stable, privacy-preserving key for in-process Server Action rate
 * limits. The raw IP/email never reaches the in-memory map.
 */
export async function actionRateLimitKey(scope: string): Promise<string> {
  const headerList = await headers();
  const forwarded = headerList.get("x-forwarded-for") ?? "";
  const ip = forwarded.split(",")[0]?.trim() || "local";

  return createHash("sha256").update(`${scope}:${ip}`).digest("hex");
}
