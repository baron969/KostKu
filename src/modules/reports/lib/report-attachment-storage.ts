import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

import { detectImageType } from "@/modules/owner/lib/property-photo-storage";

/**
 * Report evidence attachments (§9.1). Unlike listing photos, evidence is
 * stored byte-for-byte (never resized or recompressed — it may be shown to
 * the owner/admin in a dispute) under random names in a private directory
 * and served only through the session-checked route handler.
 */

export const MAX_REPORT_ATTACHMENT_BYTES = 5 * 1024 * 1024;
export const MAX_REPORT_ATTACHMENTS = 3;
export const REPORT_ATTACHMENT_PREFIX = "/api/reports/attachments/";

export class ReportAttachmentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ReportAttachmentError";
  }
}

export function reportAttachmentDirectory() {
  return path.join(process.cwd(), "storage", "uploads", "reports");
}

const EXTENSION_BY_TYPE = {
  jpeg: "jpg",
  png: "png",
  webp: "webp",
} as const;

/** Validates one evidence file and stores its original bytes. */
export async function saveReportAttachment(file: File): Promise<string> {
  if (file.size > MAX_REPORT_ATTACHMENT_BYTES) {
    throw new ReportAttachmentError("Ukuran bukti maksimal 5 MB per berkas.");
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = detectImageType(bytes);
  if (!type) {
    throw new ReportAttachmentError(
      "Format bukti harus JPG, PNG, atau WEBP.",
    );
  }

  const directory = reportAttachmentDirectory();
  await mkdir(directory, { recursive: true });

  const filename = `${randomUUID()}.${EXTENSION_BY_TYPE[type]}`;
  await writeFile(path.join(directory, filename), bytes);
  return `${REPORT_ATTACHMENT_PREFIX}${filename}`;
}

/** Removes a stored attachment; ignores anything outside our folder. */
export async function removeReportAttachmentFile(url: string) {
  if (!url.startsWith(REPORT_ATTACHMENT_PREFIX)) return;

  const filename = path.basename(url);
  if (!filename || filename.includes("..")) return;

  await unlink(path.join(reportAttachmentDirectory(), filename)).catch(() => {
    // A missing file is not an error for the caller.
  });
}
