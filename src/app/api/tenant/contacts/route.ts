import { z } from "zod";

import { actionRateLimitKey } from "@/lib/action-rate-limit";
import { ROLES } from "@/lib/permissions";
import { consumeRateLimit } from "@/lib/rate-limit";
import { requireApiRole } from "@/lib/session";
import { prisma } from "@/lib/prisma";

const bodySchema = z.object({ propertyId: z.string().uuid() });

/**
 * POST /api/tenant/contacts
 *
 * Records that the signed-in tenant tapped the WhatsApp contact button for
 * a published listing, for the tenant activity timeline.
 */
export async function POST(request: Request) {
  const { user, response } = await requireApiRole(ROLES.TENANT);
  if (response) return response;

  const limit = consumeRateLimit(
    await actionRateLimitKey("tenant-contacts"),
    30,
    60 * 1000,
  );
  if (!limit.allowed) {
    return Response.json(
      { error: "RATE_LIMITED", message: "Terlalu banyak permintaan." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "INVALID_BODY", message: "Body permintaan tidak valid." },
      { status: 400 },
    );
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "INVALID_BODY", message: "ID kost tidak valid." },
      { status: 400 },
    );
  }

  const property = await prisma.property.findFirst({
    where: { id: parsed.data.propertyId, status: "PUBLISHED" },
    select: { id: true },
  });
  if (!property) {
    return Response.json(
      { error: "NOT_FOUND", message: "Properti tidak ditemukan." },
      { status: 404 },
    );
  }

  await prisma.ownerContactEvent.create({
    data: { tenantId: user.id, propertyId: property.id },
  });

  return Response.json({ ok: true }, { status: 201 });
}
