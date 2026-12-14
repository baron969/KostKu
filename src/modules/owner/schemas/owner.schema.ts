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

/** Selected facility ids (property-level or room-level checkboxes). */
export const facilityIdsSchema = z
  .array(z.string().trim().min(1, "Fasilitas tidak dikenal"))
  .max(20, "Fasilitas yang dipilih terlalu banyak");

/** One property rule row from the repeated rule editor. */
export const propertyRuleRowSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Judul peraturan wajib diisi")
    .max(191, "Judul peraturan maksimal 191 karakter"),
  description: z
    .string()
    .trim()
    .min(1, "Deskripsi peraturan wajib diisi")
    .max(2000, "Deskripsi peraturan maksimal 2000 karakter"),
  isActive: z.boolean(),
});

export type PropertyRuleRowInput = z.infer<typeof propertyRuleRowSchema>;

/** §5.6 Room (tipe kamar) core fields. Unit *count* is managed here; the
 * physical units themselves are synced by the room actions. */
export const roomCoreSchema = z.object({
  propertyId: z.string().trim().min(1, "Pilih properti terlebih dahulu"),
  name: z
    .string()
    .trim()
    .min(2, "Nama tipe kamar minimal 2 karakter")
    .max(191, "Nama tipe kamar maksimal 191 karakter"),
  description: z
    .string()
    .trim()
    .max(2000, "Deskripsi kamar maksimal 2000 karakter")
    .transform((value) => (value === "" ? undefined : value))
    .optional(),
  unitCount: z
    .number({ message: "Jumlah unit harus angka" })
    .int("Jumlah unit harus bilangan bulat")
    .min(0, "Jumlah unit minimal 0")
    .max(200, "Jumlah unit maksimal 200"),
});

export type RoomCoreInput = z.infer<typeof roomCoreSchema>;

/** One rental-option row (duration + price + DP) for a room type. */
export const rentalOptionRowSchema = z
  .object({
    durationMonths: z
      .number({ message: "Durasi sewa harus angka" })
      .int("Durasi sewa harus bilangan bulat")
      .min(1, "Durasi sewa minimal 1 bulan")
      .max(60, "Durasi sewa maksimal 60 bulan"),
    price: z
      .number({ message: "Harga sewa harus angka" })
      .int("Harga sewa harus bilangan bulat")
      .positive("Harga sewa harus lebih dari 0")
      .max(999_999_999, "Harga sewa terlalu besar"),
    dpAmount: z
      .number({ message: "Uang muka harus angka" })
      .int("Uang muka harus bilangan bulat")
      .min(0, "Uang muka minimal 0")
      .max(999_999_999, "Uang muka terlalu besar"),
    isActive: z.boolean(),
  })
  .refine((row) => row.dpAmount <= row.price, {
    message: "Uang muka tidak boleh melebihi harga sewa",
    path: ["dpAmount"],
  });

export type RentalOptionRowInput = z.infer<typeof rentalOptionRowSchema>;

export const roomUnitStatusSchema = z.enum(["ACTIVE", "MAINTENANCE", "INACTIVE"]);

export type RoomUnitStatusValue = z.infer<typeof roomUnitStatusSchema>;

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
  // Checkbox: "on" when ticked, absent when unticked.
  showWhatsAppContact: z.enum(["on"]).optional(),
  address: z
    .string()
    .trim()
    .max(500, "Alamat maksimal 500 karakter"),
  birthDate: dateField,
});

export type OwnerProfileInput = z.infer<typeof ownerProfileSchema>;

/** A required calendar date as `YYYY-MM-DD` (form date inputs). */
const requiredDateField = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Pilih tanggal terlebih dahulu")
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }, "Tanggal tidak valid");

/**
 * §5.7 Manual occupancy record. The tenant is an existing TENANT account
 * (PRD: penghuni wajib memiliki akun); the lease itself may exist without a
 * booking, for occupants recorded directly by the owner.
 */
export const tenantLeaseSchema = z
  .object({
    tenantId: z.string().trim().min(1, "Pilih penghuni terlebih dahulu"),
    roomUnitId: z.string().trim().min(1, "Pilih unit kamar terlebih dahulu"),
    startDate: requiredDateField,
    endDate: requiredDateField,
  })
  .refine((data) => data.endDate > data.startDate, {
    message:
      "Tanggal akhir sewa harus setelah tanggal mulai (akhir sewa tidak termasuk).",
    path: ["endDate"],
  });

export type TenantLeaseInput = z.infer<typeof tenantLeaseSchema>;

export const leaseStatusSchema = z.enum(["ACTIVE", "COMPLETED", "TERMINATED"]);

export type LeaseStatusValue = z.infer<typeof leaseStatusSchema>;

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

/**
 * Parses repeated editor rows encoded as indexed field names
 * (`<prefix>_<index>`, e.g. `rentalPrice_0`) into one record per row index.
 * `spec` maps a logical field name to its form prefix. Checkbox fields are
 * simply absent from a row's record when unticked.
 */
export function parseIndexedFormRows(
  formData: FormData,
  spec: Record<string, string>,
) {
  const byIndex = new Map<number, Record<string, string>>();
  const matchers = Object.entries(spec).map(([logical, prefix]) => ({
    logical,
    pattern: new RegExp(`^${prefix}_(\\d+)$`),
  }));

  for (const [key, value] of formData.entries()) {
    if (typeof value !== "string") continue;
    for (const { logical, pattern } of matchers) {
      const match = pattern.exec(key);
      if (match) {
        const index = Number(match[1]);
        const row = byIndex.get(index) ?? {};
        row[logical] = value;
        byIndex.set(index, row);
        break;
      }
    }
  }

  return [...byIndex.entries()]
    .sort(([a], [b]) => a - b)
    .map(([index, fields]) => ({ index, fields }));
}
