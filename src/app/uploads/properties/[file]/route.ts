import { readFile } from "node:fs/promises";
import path from "node:path";

import { propertyPhotoDirectory } from "@/modules/owner/lib/property-photo-storage";

const CONTENT_TYPE_BY_EXTENSION: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

/**
 * Serves locally stored property photos. The filename is restricted to the
 * UUID plus a known image extension, so a request cannot traverse outside
 * the directory. Names are unique and immutable, hence the long cache.
 */
export async function GET(
  _request: Request,
  context: RouteContext<"/uploads/properties/[file]">,
) {
  const { file } = await context.params;

  const match = /^([0-9a-f-]{36})\.(jpg|png|webp)$/i.exec(file);

  if (!match) {
    return new Response("Not found", { status: 404 });
  }

  const contentType = CONTENT_TYPE_BY_EXTENSION[match[2].toLowerCase()];

  try {
    const bytes = await readFile(path.join(propertyPhotoDirectory(), file));

    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(bytes.byteLength),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
