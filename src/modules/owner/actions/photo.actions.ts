"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { ROLES } from "@/lib/permissions";
import { requireRole } from "@/server/policies/auth-guard";
import {
  ForbiddenError,
  NotFoundError,
  assertPropertyOwnership,
} from "@/server/policies/ownership";
import {
  MAX_PROPERTY_PHOTOS,
  PropertyPhotoError,
  processPropertyPhoto,
  removePropertyPhotoFile,
  saveProcessedPropertyPhoto,
} from "@/modules/owner/lib/property-photo-storage";
import type { OwnerActionResult } from "@/modules/owner/actions/property.actions";

function ownershipMessage(error: unknown) {
  if (error instanceof ForbiddenError) {
    return "Anda tidak memiliki akses ke properti ini.";
  }
  if (error instanceof NotFoundError) {
    return "Foto tidak ditemukan.";
  }
  return null;
}

async function assertImageOwnership(imageId: string, ownerId: string) {
  const image = await prisma.propertyImage.findUnique({
    where: { id: imageId },
    select: {
      id: true,
      imageUrl: true,
      sortOrder: true,
      propertyId: true,
      property: { select: { slug: true } },
    },
  });

  if (!image) throw new NotFoundError("Photo not found.");

  await assertPropertyOwnership(image.propertyId, ownerId);
  return image;
}

function revalidatePhotoPaths(propertyId: string, slug: string) {
  revalidatePath(`/owner/properties/${propertyId}/edit`);
  revalidatePath("/owner/properties");
  revalidatePath("/owner/dashboard");
  revalidatePath(`/kost/${slug}`);
  revalidatePath("/search");
  revalidatePath("/");
}

function photoFiles(formData: FormData) {
  return formData
    .getAll("photos")
    .filter((value): value is File => value instanceof File && value.size > 0);
}

export async function uploadPropertyPhotosAction(
  _previous: OwnerActionResult | null,
  formData: FormData,
): Promise<OwnerActionResult> {
  const user = await requireRole(ROLES.OWNER);
  const propertyId = String(formData.get("propertyId") ?? "");
  const files = photoFiles(formData);

  if (!propertyId) return { ok: false, message: "Properti tidak dikenal." };
  if (files.length === 0) {
    return { ok: false, message: "Pilih foto terlebih dahulu." };
  }

  let property;
  try {
    property = await assertPropertyOwnership(propertyId, user.id);
  } catch (error) {
    const message = ownershipMessage(error);
    if (message) return { ok: false, message };
    throw error;
  }

  const existing = await prisma.propertyImage.findMany({
    where: { propertyId },
    select: { sortOrder: true },
  });
  if (existing.length + files.length > MAX_PROPERTY_PHOTOS) {
    return {
      ok: false,
      message: `Maksimal ${MAX_PROPERTY_PHOTOS} foto per properti. Hapus foto lama terlebih dahulu.`,
    };
  }

  const savedUrls: string[] = [];
  try {
    const processed: Buffer[] = [];
    for (const file of files) {
      processed.push(await processPropertyPhoto(file));
    }
    for (const data of processed) {
      savedUrls.push(await saveProcessedPropertyPhoto(data));
    }
  } catch (error) {
    await Promise.all(savedUrls.map((url) => removePropertyPhotoFile(url)));
    if (error instanceof PropertyPhotoError) {
      return { ok: false, message: error.message };
    }
    throw error;
  }

  const nextSortOrder =
    existing.reduce((max, photo) => Math.max(max, photo.sortOrder), -1) + 1;

  await prisma.propertyImage.createMany({
    data: savedUrls.map((imageUrl, index) => ({
      propertyId,
      imageUrl,
      sortOrder: nextSortOrder + index,
    })),
  });

  const named = await prisma.property.findUnique({
    where: { id: property.id },
    select: { slug: true },
  });
  if (named) revalidatePhotoPaths(property.id, named.slug);

  return {
    ok: true,
    message: `${savedUrls.length} foto berhasil ditambahkan.`,
  };
}

export async function replacePropertyPhotoAction(
  _previous: OwnerActionResult | null,
  formData: FormData,
): Promise<OwnerActionResult> {
  const user = await requireRole(ROLES.OWNER);
  const imageId = String(formData.get("imageId") ?? "");
  const file = photoFiles(formData)[0];

  if (!imageId) return { ok: false, message: "Foto tidak dikenal." };
  if (!file) return { ok: false, message: "Pilih foto pengganti terlebih dahulu." };

  let image;
  try {
    image = await assertImageOwnership(imageId, user.id);
  } catch (error) {
    const message = ownershipMessage(error);
    if (message) return { ok: false, message };
    throw error;
  }

  let data: Buffer;
  try {
    data = await processPropertyPhoto(file);
  } catch (error) {
    if (error instanceof PropertyPhotoError) {
      return { ok: false, message: error.message };
    }
    throw error;
  }

  const newUrl = await saveProcessedPropertyPhoto(data);
  await prisma.propertyImage.update({
    where: { id: image.id },
    data: { imageUrl: newUrl },
  });
  await removePropertyPhotoFile(image.imageUrl);

  revalidatePhotoPaths(image.propertyId, image.property.slug);
  return { ok: true, message: "Foto berhasil diganti." };
}

export async function deletePropertyPhotoAction(
  imageId: string,
): Promise<OwnerActionResult> {
  const user = await requireRole(ROLES.OWNER);

  let image;
  try {
    image = await assertImageOwnership(imageId, user.id);
  } catch (error) {
    const message = ownershipMessage(error);
    if (message) return { ok: false, message };
    throw error;
  }

  await prisma.propertyImage.delete({ where: { id: image.id } });
  await removePropertyPhotoFile(image.imageUrl);

  revalidatePhotoPaths(image.propertyId, image.property.slug);
  return { ok: true, message: "Foto berhasil dihapus." };
}

async function orderedPhotos(propertyId: string) {
  return prisma.propertyImage.findMany({
    where: { propertyId },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: { id: true, sortOrder: true },
  });
}

export async function movePropertyPhotoAction(
  imageId: string,
  direction: "up" | "down",
): Promise<OwnerActionResult> {
  const user = await requireRole(ROLES.OWNER);

  let image;
  try {
    image = await assertImageOwnership(imageId, user.id);
  } catch (error) {
    const message = ownershipMessage(error);
    if (message) return { ok: false, message };
    throw error;
  }

  const photos = await orderedPhotos(image.propertyId);
  const index = photos.findIndex((photo) => photo.id === image.id);
  const swapIndex = direction === "up" ? index - 1 : index + 1;
  if (index === -1 || swapIndex < 0 || swapIndex >= photos.length) {
    return { ok: false, message: "Foto sudah berada di posisi tersebut." };
  }

  const other = photos[swapIndex];
  await prisma.$transaction([
    prisma.propertyImage.update({
      where: { id: image.id },
      data: { sortOrder: other.sortOrder },
    }),
    prisma.propertyImage.update({
      where: { id: other.id },
      data: { sortOrder: image.sortOrder },
    }),
  ]);

  revalidatePhotoPaths(image.propertyId, image.property.slug);
  return { ok: true, message: "Urutan foto diperbarui." };
}

export async function setPrimaryPropertyPhotoAction(
  imageId: string,
): Promise<OwnerActionResult> {
  const user = await requireRole(ROLES.OWNER);

  let image;
  try {
    image = await assertImageOwnership(imageId, user.id);
  } catch (error) {
    const message = ownershipMessage(error);
    if (message) return { ok: false, message };
    throw error;
  }

  const photos = await orderedPhotos(image.propertyId);
  if (photos[0]?.id === image.id) {
    return { ok: true, message: "Foto ini sudah menjadi foto utama." };
  }

  const reordered = [
    image,
    ...photos.filter((photo) => photo.id !== image.id),
  ];
  await prisma.$transaction(
    reordered.map((photo, index) =>
      prisma.propertyImage.update({
        where: { id: photo.id },
        data: { sortOrder: index },
      }),
    ),
  );

  revalidatePhotoPaths(image.propertyId, image.property.slug);
  return { ok: true, message: "Foto utama diperbarui." };
}
