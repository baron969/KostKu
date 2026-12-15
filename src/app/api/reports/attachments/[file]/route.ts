import { readFile } from "node:fs/promises";
import path from "node:path";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { reportAttachmentDirectory } from "@/modules/reports/lib/report-attachment-storage";

const CONTENT_TYPE_BY_EXTENSION: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

/**
 * Serves report evidence only to the report's reporter and to admins.
 * Anyone else — including other signed-in users — gets the same 404 as a
 * missing file, so attachment URLs cannot be probed for existence.
 */
export async function GET(
  _request: Request,
  context: RouteContext<"/api/reports/attachments/[file]">,
) {
  const { file } = await context.params;

  const match = /^([0-9a-f-]{36})\.(jpg|png|webp)$/i.exec(file);
  if (!match) {
    return new Response("Not found", { status: 404 });
  }

  const session = await getSession();
  if (!session) {
    return new Response("Not found", { status: 404 });
  }

  const attachment = await prisma.reportAttachment.findFirst({
    where: { fileUrl: { endsWith: file } },
    select: {
      report: {
        select: {
          reporterId: true,
          assignedTo: true,
        },
      },
    },
  });

  const user = session.user;
  const allowed =
    user.role === "ADMIN" ||
    user.id === attachment?.report.reporterId ||
    user.id === attachment?.report.assignedTo;
  if (!attachment || !allowed) {
    return new Response("Not found", { status: 404 });
  }

  const contentType = CONTENT_TYPE_BY_EXTENSION[match[2].toLowerCase()];

  try {
    const bytes = await readFile(path.join(reportAttachmentDirectory(), file));

    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(bytes.byteLength),
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
