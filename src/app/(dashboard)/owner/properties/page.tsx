import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Plus } from "lucide-react";

import { requireRole } from "@/server/policies/auth-guard";
import { ROLES } from "@/lib/permissions";
import { PageHeader, PageStack } from "@/components/layouts/dashboard-shell";
import { Button } from "@/components/ui/button";
import {
  OwnerPropertyList,
  OwnerPropertyListSkeleton,
  PropertyFilterChips,
} from "@/modules/owner/components/owner-property-list";
import { getOwnerPropertyList } from "@/modules/owner/queries";
import type { PropertyStatus } from "@/generated/prisma/enums";

const STATUSES: readonly PropertyStatus[] = ["DRAFT", "PUBLISHED", "ARCHIVED"];

function parseStatus(value: string | undefined): PropertyStatus | undefined {
  return STATUSES.find((status) => status === value);
}

async function PropertyListSection({
  ownerId,
  status,
  filter,
}: {
  ownerId: string;
  status?: PropertyStatus;
  filter: string;
}) {
  await connection();

  const properties = await getOwnerPropertyList(ownerId, status);

  return <OwnerPropertyList properties={properties} filter={filter} />;
}

export default async function OwnerPropertiesPage({
  searchParams,
}: PageProps<"/owner/properties">) {
  const user = await requireRole(ROLES.OWNER);
  const params = await searchParams;
  const filter = typeof params.status === "string" ? params.status : "";
  const status = parseStatus(filter);

  return (
    <PageStack>
      <PageHeader
        title="Properti saya"
        description="Kelola informasi, status publikasi, dan keterisian setiap kost."
        actions={
          <Button asChild leadingIcon={<Plus strokeWidth={1.5} />}>
            <Link href="/owner/properties/new">Tambah properti</Link>
          </Button>
        }
      />

      <PropertyFilterChips active={status ?? ""} />

      <Suspense fallback={<OwnerPropertyListSkeleton />}>
        <PropertyListSection
          ownerId={user.id}
          status={status}
          filter={status ?? ""}
        />
      </Suspense>
    </PageStack>
  );
}
