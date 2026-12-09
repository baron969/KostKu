import { z } from "zod";

/**
 * Owner module schemas.
 *
 * Every server action re-parses its input with these schemas; the client forms
 * use the same rules so the two can never drift. Messages are written as
 * instructions ("Pilih kecamatan") rather than field names.
 */

const boardingTypeField = z.enum(["MALE", "FEMALE", "MIXED"], {
  message: "Pilih tipe kost",
});

const propertyNameField = z
  .string()
  .trim()
  .min(3, "Nama properti minimal 3 karakter")
  .max(191, "Nama properti maksimal 191 karakter");

const propertyDescriptionField = z
  .string()
  .trim()
  .min(40, "Deskripsi minimal 40 karakter agar calon penghuni mendapat gambaran")
  .max(5000, "Deskripsi maksimal 5000 karakter");

const propertyAddressField = z
  .string()
  .trim()
  .min(10, "Alamat minimal 10 karakter")
  .max(500, "Alamat maksimal 500 karakter");

const propertyDistrictField = z
  .string()
  .trim()
  .min(1, "Pilih kecamatan lokasi kost");

/** Fields required by 5.3 before a listing may be published. */
export const propertyCoreSchema = z.object({
  name: propertyNameField,
  description: propertyDescriptionField,
  address: propertyAddressField,
  districtId: propertyDistrictField,
  boardingType: boardingTypeField,
});

export type PropertyCoreInput = z.infer<typeof propertyCoreSchema>;

export const createPropertySchema = propertyCoreSchema;

export const updatePropertySchema = propertyCoreSchema.extend({
  id: z.string().trim().min(1, "Properti tidak dikenal"),
});

export type UpdatePropertyInput = z.infer<typeof updatePropertySchema>;

export const propertyStatusSchema = z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]);

export type PropertyStatusValue = z.infer<typeof propertyStatusSchema>;

export const propertyIntentSchema = z.enum(["draft", "publish"]);

export type PropertyIntent = z.infer<typeof propertyIntentSchema>;

/** Phone is optional on the profile, but must be valid when supplied. */
const phoneField = z
  .string()
  .trim()
  .refine(
    (value) =>
      value === "" || /^(\+62|62|0)8[1-9][0-9]{6,11}$/.test(value),
    "Nomor telepon tidak valid. Contoh: 081234567890",
  );

const dateField = z
  .string()
  .trim()
  .refine((value) => {
    if (value === "") return true;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

    const date = new Date(`${value}T00:00:00.000Z`);
    return (
      !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === value &&
      date <= new Date()
    );
  }, "Tanggal lahir tidak valid");

export const ownerProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter")
    .max(100, "Nama maksimal 100 karakter"),
  phone: phoneField,
  address: z
    .string()
    .trim()
    .max(500, "Alamat maksimal 500 karakter"),
  birthDate: dateField,
});

export type OwnerProfileInput = z.infer<typeof ownerProfileSchema>;

/**
 * Turns a FormData into a plain object so the same schema can validate both a
 * Server Action payload and (later) an API request body.
 */
export function formDataToObject(formData: FormData) {
  return Object.fromEntries(
    Array.from(formData.entries()).filter(
      (entry): entry is [string, string] => typeof entry[1] === "string",
    ),
  );
}
