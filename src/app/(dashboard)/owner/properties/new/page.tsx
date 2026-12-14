import { Suspense } from "react";
import { connection } from "next/server";

import { requireRole } from "@/server/policies/auth-guard";
import { ROLES } from "@/lib/permissions";
import { PageHeader, PageStack } from "@/components/layouts/dashboard-shell";
import { Skeleton } from "@/components/ui/feedback";
import { PropertyForm } from "@/modules/owner/components/property-form";
import { getOwnerDistricts, getOwnerFacilities } from "@/modules/owner/queries";

async function NewPropertySection() {
  await connection();

  const [districts, facilities] = await Promise.all([
    getOwnerDistricts(),
    getOwnerFacilities(),
  ]);

  return (
    <PropertyForm mode="create" districts={districts} facilities={facilities} />
  );
}

function FormSkeleton() {
  return (
    <div role="status" aria-busy="true" className="grid gap-5 lg:grid-cols-3">
      <span className="sr-only">Memuat formulir properti</span>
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
  );
}

export default async function NewOwnerPropertyPage() {
  await requireRole(ROLES.OWNER);

  return (
    <PageStack>
      <PageHeader
        title="Tambah properti"
        description="Isi informasi dasar properti. Anda dapat menyimpannya sebagai draft dan mempublikasikannya nanti."
      />

      <Suspense fallback={<FormSkeleton />}>
        <NewPropertySection />
      </Suspense>
    </PageStack>
  );
}
