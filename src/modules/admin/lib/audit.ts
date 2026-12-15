import { headers } from "next/headers";
import type { Prisma } from "@/generated/prisma/client";

/** Best-effort client IP for audit rows; null when no proxy header exists. */
export async function getClientIp() {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || h.get("x-real-ip") || null;
}

export type AuditLogInput = {
  actorId: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Prisma.InputJsonValue;
  ipAddress?: string | null;
};

/**
 * Appends one audit row inside the caller's transaction so the record and
 * the mutation it describes commit or roll back together (§8.4).
 */
export async function recordAuditLog(
  tx: Prisma.TransactionClient,
  input: AuditLogInput,
) {
  await tx.auditLog.create({
    data: {
      actorId: input.actorId,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId ?? null,
      metadata: input.metadata,
      ipAddress: input.ipAddress ?? null,
    },
  });
}
