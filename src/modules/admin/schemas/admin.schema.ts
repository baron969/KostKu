import { z } from "zod";

/** Admin suspends or reactivates a user account (§8.2); a reason is required. */
export const userStatusChangeSchema = z.object({
  status: z.enum(["ACTIVE", "SUSPENDED"], {
    message: "Status akun tidak dikenal",
  }),
  reason: z
    .string()
    .trim()
    .min(1, "Alasan wajib diisi")
    .max(2000, "Alasan maksimal 2000 karakter"),
});

export type UserStatusChangeInput = z.infer<typeof userStatusChangeSchema>;

/**
 * Property moderation (§8.3): archiving hides a violating listing and
 * requires a reason; restoring it may carry an optional note. Content
 * fields of the property are never part of this payload.
 */
export const propertyModerationSchema = z
  .object({
    status: z.enum(["ARCHIVED", "PUBLISHED"], {
      message: "Status moderasi tidak dikenal",
    }),
    reason: z
      .string()
      .trim()
      .max(2000, "Alasan maksimal 2000 karakter")
      .optional(),
  })
  .refine((data) => data.status !== "ARCHIVED" || (data.reason?.length ?? 0) > 0, {
    message: "Alasan pengarsipan wajib diisi",
    path: ["reason"],
  });

export type PropertyModerationInput = z.infer<
  typeof propertyModerationSchema
>;
