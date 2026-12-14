import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

import sharp from "sharp";

/**
 * Local property-photo storage (§5.5), following the avatar pattern: files
 * live in `storage/uploads/properties` (outside `public/`, whose contents
 * `next start` only serves from build time) and are served publicly through
 * `/uploads/properties/[file]`.
 *
 * Uploads are validated before any processing: an allowlist of JPEG/PNG/WebP
 * by magic bytes (never the client-supplied MIME) and a 5 MB ceiling. The
 * stored file is always WebP, resized to at most 1920px wide, which is the
 * optimisation step — originals are never kept.
 */

export const MAX_PROPERTY_PHOTO_BYTES = 5 * 1024 * 1024;
export const PROPERTY_PHOTO_PREFIX = "/uploads/properties/";
export const MAX_PROPERTY_PHOTOS = 20;

export class PropertyPhotoError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PropertyPhotoError";
  }
}

/** Detects JPEG/PNG/WebP by signature bytes; null for anything else (incl. SVG). */
export function detectImageType(
  bytes: Uint8Array,
): "jpeg" | "png" | "webp" | null {
  if (bytes.length < 12) return null;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "jpeg";
  }
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return "png";
  }
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "webp";
  }
  return null;
}

/**
 * Validates and optimises one uploaded photo into stored WebP bytes.
 * Pure with respect to the filesystem so tests can call it directly.
 */
export async function processPropertyPhoto(file: File): Promise<Buffer> {
  if (file.size > MAX_PROPERTY_PHOTO_BYTES) {
    throw new PropertyPhotoError("Ukuran foto maksimal 5 MB.");
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!detectImageType(bytes)) {
    throw new PropertyPhotoError("Format foto harus JPG, PNG, atau WEBP.");
  }

  try {
    return await sharp(bytes)
      .rotate()
      .resize({ width: 1920, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer();
  } catch {
    throw new PropertyPhotoError(
      "Isi file tidak cocok dengan format gambar. Pilih foto lain.",
    );
  }
}

export function propertyPhotoDirectory() {
  return path.join(process.cwd(), "storage", "uploads", "properties");
}

/** Saves already-processed bytes under a random name; returns the public URL. */
export async function saveProcessedPropertyPhoto(
  data: Buffer,
): Promise<string> {
  const directory = propertyPhotoDirectory();
  await mkdir(directory, { recursive: true });

  const filename = `${randomUUID()}.webp`;
  await writeFile(path.join(directory, filename), data);
  return `${PROPERTY_PHOTO_PREFIX}${filename}`;
}

/** Full upload pipeline: validate + optimise + save. Returns the public URL. */
export async function savePropertyPhoto(file: File): Promise<string> {
  return saveProcessedPropertyPhoto(await processPropertyPhoto(file));
}

/** Removes a previously stored photo; ignores anything outside our folder. */
export async function removePropertyPhotoFile(url: string) {
  if (!url.startsWith(PROPERTY_PHOTO_PREFIX)) return;

  const filename = path.basename(url);
  if (!filename || filename.includes("..")) return;

  await unlink(path.join(propertyPhotoDirectory(), filename)).catch(() => {
    // A missing file is not an error for the caller.
  });
}
