import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { CircleCheck } from "lucide-react";

import { requireRole } from "@/server/policies/auth-guard";
import { ROLES } from "@/lib/permissions";
import { PageHeader, PageStack } from "@/components/layouts/dashboard-shell";
import { Alert, Skeleton } from "@/components/ui/feedback";
import {
  PropertyForm,
  type PropertyFormValues,
} from "@/modules/owner/components/property-form";
import { PropertyPhotoManager } from "@/modules/owner/components/property-photo-manager";
import {
  getOwnerDistricts,
  getOwnerFacilities,
  getOwnerPropertyForEdit,
  getOwnerPropertyPhotos,
} from "@/modules/owner/queries";

function EditSkeleton() {
  return (
    <PageStack>
      <div>
        <Skeleton className="h-7 w-56" />
        <Skeleton className="mt-2 h-4 w-80" />
      </div>
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <div className="rounded-lg border border-border bg-surface p-5">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="mt-2 h-3 w-64" />
            <Skeleton className="mt-6 h-10 w-full" />
            <Skeleton className="mt-4 h-28 w-full" />
            <Skeleton className="mt-4 h-10 w-full" />
          </div>
        </div>
        <div className="rounded-lg border border-border bg-surface p-5">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="mt-4 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-3/4" />
        </div>
      </div>
    </PageStack>
  );
}

async function EditPropertySection({
  ownerId,
  propertyId,
  notice,
}: {
  ownerId: string;
  propertyId: string;
  notice?: "created" | "published";
}) {
  await connection();

  const [property, districts, facilities, photos] = await Promise.all([
    getOwnerPropertyForEdit(ownerId, propertyId),
    getOwnerDistricts(),
    getOwnerFacilities(),
    getOwnerPropertyPhotos(ownerId, propertyId),
  ]);

  if (!property) notFound();

  const initial: PropertyFormValues = {
    id: property.id,
    name: property.name,
    description: property.description,
    address: property.address,
    districtId: property.districtId,
    boardingType: property.boardingType,
    status: property.status,
    slug: property.slug,
    facilityIds: property.facilities.map((item) => item.facilityId),
    rules: property.rules,
  };

  return (
    <PageStack>
      <PageHeader
        title={property.name}
        description="Perbarui informasi properti. Perubahan pada properti yang sudah dipublikasikan langsung tampil di katalog."
      />

      {notice ? (
        <Alert tone="success" icon={<CircleCheck strokeWidth={1.5} />}>
          {notice === "published"
            ? "Properti berhasil dibuat dan dipublikasikan."
            : "Properti berhasil disimpan sebagai draft."}
        </Alert>
      ) : null}

      <PropertyForm
        mode="edit"
        districts={districts}
        facilities={facilities}
        property={initial}
      />

      <PropertyPhotoManager propertyId={property.id} photos={photos} />
    </PageStack>
  );
}

export default async function EditOwnerPropertyPage({
  params,
  searchParams,
}: PageProps<"/owner/properties/[id]/edit">) {
  const user = await requireRole(ROLES.OWNER);
  const { id } = await params;
  const query = await searchParams;

  const notice =
    query.published === "1"
      ? "published"
      : query.created === "1"
        ? "created"
        : undefined;

  return (
    <Suspense fallback={<EditSkeleton />}>
      <EditPropertySection
        ownerId={user.id}
        propertyId={id}
        notice={notice}
      />
    </Suspense>
  );
}
