import { actionRateLimitKey } from "@/lib/action-rate-limit";
import { normalizeSearchParams } from "@/lib/search-params";
import { ROLES } from "@/lib/permissions";
import { consumeRateLimit } from "@/lib/rate-limit";
import { requireApiRole } from "@/lib/session";
import { prisma } from "@/lib/prisma";

/**
 * POST /api/tenant/search-history
 *
 * Records one distinct catalogue search for the signed-in tenant. Blank
 * searches and repeats of the tenant's latest criteria are ignored so the
 * history stays a list of deliberate searches, not page loads.
 */
export async function POST(request: Request) {
  const { user, response } = await requireApiRole(ROLES.TENANT);
  if (response) return response;

  const limit = consumeRateLimit(
    await actionRateLimitKey("tenant-search-history"),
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
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return Response.json(
      { error: "INVALID_BODY", message: "Body permintaan tidak valid." },
      { status: 400 },
    );
  }

  const filters = normalizeSearchParams(body as Parameters<typeof normalizeSearchParams>[0]);
  const hasFilters = Boolean(
    filters.q ||
      filters.district ||
      filters.minPrice !== undefined ||
      filters.maxPrice !== undefined ||
      filters.boardingType ||
      (filters.facilityIds && filters.facilityIds.length > 0) ||
      filters.availableOnly ||
      (filters.sort && filters.sort !== "newest"),
  );
  if (!hasFilters) {
    return Response.json({ ok: true, recorded: false });
  }

  const latest = await prisma.searchHistory.findFirst({
    where: { tenantId: user.id },
    orderBy: { createdAt: "desc" },
    select: {
      query: true,
      districtSlug: true,
      minPrice: true,
      maxPrice: true,
      boardingType: true,
      facilityIds: true,
      availableOnly: true,
      sort: true,
    },
  });

  const sameFacilities =
    JSON.stringify([...(filters.facilityIds ?? [])].sort()) ===
    JSON.stringify(
      Array.isArray(latest?.facilityIds)
        ? [...latest.facilityIds].sort()
        : [],
    );
  if (
    latest &&
    latest.query === (filters.q ?? null) &&
    latest.districtSlug === (filters.district ?? null) &&
    latest.minPrice === (filters.minPrice ?? null) &&
    latest.maxPrice === (filters.maxPrice ?? null) &&
    latest.boardingType === (filters.boardingType ?? null) &&
    latest.availableOnly === Boolean(filters.availableOnly) &&
    latest.sort === (filters.sort ?? null) &&
    sameFacilities
  ) {
    return Response.json({ ok: true, recorded: false });
  }

  await prisma.searchHistory.create({
    data: {
      tenantId: user.id,
      query: filters.q ?? null,
      districtSlug: filters.district ?? null,
      minPrice: filters.minPrice ?? null,
      maxPrice: filters.maxPrice ?? null,
      boardingType: filters.boardingType ?? null,
      facilityIds: filters.facilityIds ?? [],
      availableOnly: Boolean(filters.availableOnly),
      sort: filters.sort ?? null,
      page: 1,
    },
  });

  return Response.json({ ok: true, recorded: true }, { status: 201 });
}
