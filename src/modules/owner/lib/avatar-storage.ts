import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Local avatar storage.
 *
 * Development/MVP storage: files land in `storage/uploads/avatars` and are
 * served through `/uploads/avatars/[file]`. They intentionally do not live in
 * `public/`: `next start` only serves files that existed at build time, so a
 * runtime upload would 404 there. This does not survive serverless deployments
 * or multiple instances — move to object storage before production.
 *
 * Validation is deliberately strict:
 *   - only JPEG, PNG and WebP,
 *   - signature bytes checked, not just the client-supplied MIME type,
 *   - 2 MB ceiling.
 * SVG is rejected because it can carry script.
 */

export const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
export const AVATAR_PREFIX = "/uploads/avatars/";

const EXTENSION_BY_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export class AvatarError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AvatarError";
  }
}

function hasSignature(bytes: Uint8Array, mime: string): boolean {
  if (bytes.length < 12) return false;

  if (mime === "image/jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }

  if (mime === "image/png") {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47
    );
  }

  if (mime === "image/webp") {
    return (
      bytes[0] === 0x52 && // R
      bytes[1] === 0x49 && // I
      bytes[2] === 0x46 && // F
      bytes[3] === 0x46 && // F
      bytes[8] === 0x57 && // W
      bytes[9] === 0x45 && // E
      bytes[10] === 0x42 && // B
      bytes[11] === 0x50 // P
    );
  }

  return false;
}

export function avatarDirectory() {
  return path.join(process.cwd(), "storage", "uploads", "avatars");
}

/** Saves a validated upload and returns its public URL. */
export async function saveAvatar(file: File): Promise<string> {
  const extension = EXTENSION_BY_MIME[file.type];

  if (!extension) {
    throw new AvatarError("Format foto harus JPG, PNG, atau WEBP.");
  }

  if (file.size > MAX_AVATAR_BYTES) {
    throw new AvatarError("Ukuran foto maksimal 2 MB.");
  }

  const bytes = new Uint8Array(await file.arrayBuffer());

  if (!hasSignature(bytes, file.type)) {
    throw new AvatarError(
      "Isi file tidak cocok dengan format gambar. Pilih foto lain.",
    );
  }

  const directory = avatarDirectory();
  await mkdir(directory, { recursive: true });

  const filename = `${randomUUID()}.${extension}`;
  await writeFile(path.join(directory, filename), bytes);

  return `${AVATAR_PREFIX}${filename}`;
}

/** Removes a previously uploaded avatar. Ignores anything outside our folder. */
export async function removeAvatar(url: string | null | undefined) {
  if (!url || !url.startsWith(AVATAR_PREFIX)) return;

  const filename = path.basename(url);

  // `path.basename` already blocks traversal, but keep the guard explicit.
  if (!filename || filename.includes("..")) return;

  await unlink(path.join(avatarDirectory(), filename)).catch(() => {
    // A missing file is not an error for the caller.
  });
}
