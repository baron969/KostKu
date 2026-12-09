import { actionRateLimitKey } from "@/lib/action-rate-limit";
import { prisma } from "@/lib/prisma";
import { consumeRateLimit } from "@/lib/rate-limit";
import { getSession } from "@/lib/session";

const VIEW_WINDOW_MS = 60 * 1000;
const VIEW_MAX_PER_WINDOW = 120;

/**
 * POST /api/properties/[slug]/view
 *
 * Public, unauthenticated analytics. The owner's own visits are not counted so
 * the dashboard reflects real interest. Only published listings accept views.
 */
export async function POST(
  _request: Request,
  context: RouteContext<"/api/properties/[slug]/view">,
) {
  const { slug } = await context.params;

  const limit = consumeRateLimit(
    await actionRateLimitKey("property-view"),
    VIEW_MAX_PER_WINDOW,
    VIEW_WINDOW_MS,
  );

  if (!limit.allowed) {
    return Response.json(
      { error: "RATE_LIMITED", message: "Terlalu banyak permintaan." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  const property = await prisma.property.findUnique({
    where: { slug },
    select: { id: true, ownerId: true, status: true },
  });

  if (!property || property.status !== "PUBLISHED") {
    return Response.json(
      { error: "NOT_FOUND", message: "Properti tidak ditemukan." },
      { status: 404 },
    );
  }

  const session = await getSession();

  if (session?.user.id === property.ownerId) {
    return Response.json({ ok: true, counted: false });
  }

  await prisma.propertyView.create({
    data: {
      propertyId: property.id,
      viewerId: session?.user.id ?? null,
    },
  });

  return Response.json({ ok: true, counted: true });
}
