import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";

import { requireRole } from "@/server/policies/auth-guard";
import { ROLES } from "@/lib/permissions";
import { PageHeader, PageStack } from "@/components/layouts/dashboard-shell";
import { Skeleton } from "@/components/ui/feedback";
import { formatDate } from "@/modules/owner/lib/format";
import { getTenantProfile } from "@/modules/tenant/queries";
import { TenantProfileForm } from "@/modules/tenant/components/profile-form";

export const instant = false;

function ProfileSkeleton() {
  return (
    <div role="status" aria-busy="true" className="grid gap-5 lg:grid-cols-3">
      <span className="sr-only">Memuat profil</span>
      <div className="space-y-5 lg:col-span-2">
        <div className="rounded-lg border border-border bg-surface p-5">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="mt-4 h-10 w-full" />
          <Skeleton className="mt-4 h-10 w-full" />
        </div>
      </div>
      <div className="rounded-lg border border-border bg-surface p-5">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="mt-4 h-20 w-20 rounded-full" />
      </div>
    </div>
  );
}

async function ProfileSection({ userId }: { userId: string }) {
  await connection();

  const profile = await getTenantProfile(userId);
  if (!profile) notFound();

  return (
    <TenantProfileForm
      profile={{
        name: profile.name,
        email: profile.email,
        phone: profile.phone,
        image: profile.image,
        address: profile.profile?.address ?? null,
        birthDate: profile.profile?.birthDate
          ? profile.profile.birthDate.toISOString().slice(0, 10)
          : null,
        memberSince: formatDate(profile.createdAt),
        roleLabel: "Pencari Kost",
      }}
    />
  );
}

export default async function TenantProfilePage() {
  const user = await requireRole(ROLES.TENANT);

  return (
    <PageStack>
      <PageHeader
        title="Profil Saya"
        description="Perbarui data pribadi dan foto profil akun pencari kost Anda."
      />
      <Suspense fallback={<ProfileSkeleton />}>
        <ProfileSection userId={user.id} />
      </Suspense>
    </PageStack>
  );
}
