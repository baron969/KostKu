import { z } from "zod";

/**
 * Normalises public search query parameters (Section 12 "validasi input").
 *
 * Everything that reaches Prisma from the URL passes through here first:
 * unknown shapes are dropped, values are trimmed and length-capped, and the
 * district must look like a slug. A rejected value removes that filter instead
 * of failing the page, so a malformed link still renders results.
 */
const keywordSchema = z
  .string()
  .trim()
  .min(1)
  .max(100, "Kata kunci maksimal 100 karakter");

const districtSchema = z
  .string()
  .trim()
  .max(80, "Slug kecamatan terlalu panjang")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug kecamatan tidak valid");

export type RawSearchParams = {
  q?: string;
  district?: string;
};

export type NormalizedSearchParams = {
  q?: string;
  district?: string;
};

export function normalizeSearchParams(
  input: RawSearchParams,
): NormalizedSearchParams {
  const keyword = keywordSchema.safeParse(input.q);
  const district = districtSchema.safeParse(input.district);

  return {
    q: keyword.success ? keyword.data : undefined,
    district: district.success ? district.data : undefined,
  };
}
