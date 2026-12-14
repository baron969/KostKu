import { z } from "zod";

import type { BoardingType } from "@/generated/prisma/enums";

/**
 * Normalises public search query parameters (Section 12 "validasi input").
 *
 * Everything that reaches Prisma from the URL passes through here first:
 * unknown shapes are dropped, values are trimmed and length-capped, and the
 * district must look like a slug. A rejected value removes that filter instead
 * of failing the page, so a malformed link still renders results.
 *
 * Parameter names follow TDD §11.1: `district`, `minPrice`, `maxPrice`,
 * `facilities`, `boardingType`, `availability`, `page`, `sort`. The same
 * normaliser serves the search-history POST body, whose values arrive as
 * JSON types (numbers, booleans, arrays) rather than URL strings.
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

const boardingTypeSchema = z.enum(["MALE", "FEMALE", "MIXED"]);

export const searchSorts = ["newest", "priceAsc", "priceDesc"] as const;
export type SearchSort = (typeof searchSorts)[number];

const sortSchema = z.enum(searchSorts);

const facilityIdSchema =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const MAX_PRICE = 999_999_999;
const MAX_PAGE = 10_000;
const MAX_FACILITIES = 20;

/** Prices arrive as plain digits, or dot-grouped rupiah ("1.500.000"). */
function parsePrice(value: unknown): number | undefined {
  if (typeof value === "number") {
    return Number.isInteger(value) && value > 0 && value <= MAX_PRICE
      ? value
      : undefined;
  }
  if (typeof value !== "string") return undefined;

  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed) && !/^\d{1,3}(?:\.\d{3})+$/.test(trimmed)) {
    return undefined;
  }
  const parsed = Number(trimmed.replace(/\./g, ""));
  return Number.isInteger(parsed) && parsed > 0 && parsed <= MAX_PRICE
    ? parsed
    : undefined;
}

function parsePage(value: unknown): number | undefined {
  const parsed =
    typeof value === "number"
      ? value
      : typeof value === "string" && /^\d+$/.test(value.trim())
        ? Number(value.trim())
        : undefined;
  return parsed !== undefined &&
    Number.isInteger(parsed) &&
    parsed >= 1 &&
    parsed <= MAX_PAGE
    ? parsed
    : undefined;
}

/** Accepts a comma-separated string, repeated params, or a JSON array. */
function parseFacilities(value: unknown): string[] | undefined {
  const candidates: string[] = [];
  const collect = (entry: unknown) => {
    if (typeof entry !== "string") return;
    for (const part of entry.split(",")) {
      const trimmed = part.trim();
      if (trimmed) candidates.push(trimmed);
    }
  };
  if (Array.isArray(value)) {
    for (const entry of value) collect(entry);
  } else {
    collect(value);
  }

  const seen = new Set<string>();
  const facilities: string[] = [];
  for (const candidate of candidates) {
    if (!facilityIdSchema.test(candidate)) continue;
    const key = candidate.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    facilities.push(candidate);
    if (facilities.length >= MAX_FACILITIES) break;
  }
  return facilities.length > 0 ? facilities : undefined;
}

export type RawSearchParams = {
  q?: unknown;
  district?: unknown;
  minPrice?: unknown;
  maxPrice?: unknown;
  boardingType?: unknown;
  facilities?: unknown;
  availability?: unknown;
  sort?: unknown;
  page?: unknown;
};

export type NormalizedSearchParams = {
  q?: string;
  district?: string;
  minPrice?: number;
  maxPrice?: number;
  boardingType?: BoardingType;
  facilities?: string[];
  availableOnly?: boolean;
  sort?: SearchSort;
  page?: number;
};

export function normalizeSearchParams(
  input: RawSearchParams,
): NormalizedSearchParams {
  const keyword = keywordSchema.safeParse(input.q);
  const district = districtSchema.safeParse(input.district);
  const boardingType = boardingTypeSchema.safeParse(input.boardingType);
  const sort = sortSchema.safeParse(input.sort);

  let minPrice = parsePrice(input.minPrice);
  let maxPrice = parsePrice(input.maxPrice);
  // An inverted range matches nothing by construction; drop both bounds so a
  // malformed link degrades to the unfiltered catalogue instead of an
  // empty page that looks like "no kost exists".
  if (
    minPrice !== undefined &&
    maxPrice !== undefined &&
    minPrice > maxPrice
  ) {
    minPrice = undefined;
    maxPrice = undefined;
  }

  return {
    q: keyword.success ? keyword.data : undefined,
    district: district.success ? district.data : undefined,
    minPrice,
    maxPrice,
    boardingType: boardingType.success ? boardingType.data : undefined,
    facilities: parseFacilities(input.facilities),
    availableOnly:
      input.availability === true || input.availability === "true"
        ? true
        : undefined,
    sort: sort.success ? sort.data : undefined,
    page: parsePage(input.page),
  };
}
