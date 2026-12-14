import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";

import { requireRole } from "@/server/policies/auth-guard";
import { ROLES } from "@/lib/permissions";
import { PageHeader, PageStack } from "@/components/layouts/dashboard-shell";
import { Skeleton } from "@/components/ui/feedback";
import {
  OwnerProfileForm,
  type OwnerProfileFormData,
} from "@/modules/owner/components/profile-form";
import { getOwnerProfile } from "@/modules/owner/queries";
import { formatDate } from "@/modules/owner/lib/format";

function ProfileSkeleton() {
  return (
    <div role="status" aria-busy="true" className="grid gap-5 lg:grid-cols-3">
      <span className="sr-only">Memuat profil</span>
      <div className="space-y-5 lg:col-span-2">
        <div className="rounded-lg border border-border bg-surface p-5">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="mt-4 h-10 w-full" />
          <Skeleton className="mt-4 h-10 w-full" />
        </div>
      </div>
      <div className="rounded-lg border border-border bg-surface p-5">
        <Skeleton className="mx-auto size-20 rounded-full" />
        <Skeleton className="mt-4 h-10 w-full" />
      </div>
    </div>
  );
}

async function ProfileSection({ userId }: { userId: string }) {
  await connection();

  const profile = await getOwnerProfile(userId);

  if (!profile) notFound();

  const initial: OwnerProfileFormData = {
    name: profile.name,
    email: profile.email,
    phone: profile.phone,
    showWhatsAppContact: profile.showWhatsAppContact,
    image: profile.image,
    address: profile.profile?.address ?? null,
    birthDate: profile.profile?.birthDate
      ? profile.profile.birthDate.toISOString().slice(0, 10)
      : null,
    memberSince: formatDate(profile.createdAt),
    roleLabel: "Pemilik kost",
  };

  return <OwnerProfileForm profile={initial} />;
}

export default async function OwnerProfilePage() {
  const user = await requireRole(ROLES.OWNER);

  return (
    <PageStack>
      <PageHeader
        title="Profil pemilik"
        description="Kelola nama, kontak, dan foto yang mewakili akun pemilik kost Anda."
      />

      <Suspense fallback={<ProfileSkeleton />}>
        <ProfileSection userId={user.id} />
      </Suspense>
    </PageStack>
  );
}
