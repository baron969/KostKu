import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Pencil } from "lucide-react";

import { requireRole } from "@/server/policies/auth-guard";
import { ROLES } from "@/lib/permissions";
import { PageHeader, PageStack } from "@/components/layouts/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/feedback";
import { NOTIFICATION_TYPES } from "@/modules/notifications/types";
import { isNotificationEnabled } from "@/modules/notifications/preferences";
import { formatDate } from "@/modules/owner/lib/format";
import { getOwnerSettings } from "@/modules/owner/queries";
import {
  ChangePasswordForm,
  NotificationPreferenceToggle,
  SecurityNotificationRow,
  WhatsAppPrivacyToggle,
} from "@/modules/owner/components/settings-sections";

export const instant = false;

const USER_STATUS_LABEL: Record<string, string> = {
  ACTIVE: "Aktif",
  SUSPENDED: "Dinonaktifkan",
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function SettingsSkeleton() {
  return (
    <div role="status" aria-busy="true" className="space-y-5">
      <span className="sr-only">Memuat pengaturan</span>
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="rounded-lg border border-border bg-surface p-5"
        >
          <Skeleton className="h-5 w-40" />
          <Skeleton className="mt-4 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-2/3" />
        </div>
      ))}
    </div>
  );
}

async function SettingsSection({ userId }: { userId: string }) {
  await connection();

  const settings = await getOwnerSettings(userId);
  if (!settings) return null;

  const contactedEnabled = isNotificationEnabled(
    settings.notificationPreferences,
    NOTIFICATION_TYPES.OWNER_CONTACTED,
  );

  return (
    <div className="max-w-3xl space-y-5">
      <Card>
        <CardHeader className="px-5 pt-5 pb-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <CardTitle>Akun</CardTitle>
              <CardDescription>
                Ringkasan akun pemilik Anda. Ubah data diri lewat halaman
                Profil.
              </CardDescription>
            </div>
            <Button
              asChild
              variant="outline"
              size="sm"
              leadingIcon={<Pencil strokeWidth={1.5} aria-hidden="true" />}
            >
              <Link href="/owner/profile">Ubah profil</Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 px-5 pb-5">
          <div className="flex items-center gap-3">
            {settings.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={settings.image}
                alt=""
                className="size-14 shrink-0 rounded-full border border-border object-cover"
              />
            ) : (
              <span
                aria-hidden="true"
                className="flex size-14 shrink-0 items-center justify-center rounded-full bg-surface-muted text-base font-semibold text-foreground"
              >
                {initials(settings.name)}
              </span>
            )}
            <div className="min-w-0">
              <p className="font-medium text-foreground">{settings.name}</p>
              <p className="text-sm text-muted-foreground">{settings.email}</p>
              <p className="mt-1 flex flex-wrap gap-1.5">
                <Badge tone="primary">Pemilik Kost</Badge>
                <Badge
                  tone={settings.status === "ACTIVE" ? "success" : "danger"}
                  withDot
                >
                  {USER_STATUS_LABEL[settings.status] ?? settings.status}
                </Badge>
                {settings.emailVerified ? (
                  <Badge tone="neutral">Email terverifikasi</Badge>
                ) : (
                  <Badge tone="warning">Email belum terverifikasi</Badge>
                )}
              </p>
            </div>
          </div>
          <dl className="grid gap-3 border-t border-border pt-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground">Nomor telepon</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {settings.phone ?? "Belum diisi"}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Bergabung sejak</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {formatDate(settings.createdAt)}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="px-5 pt-5 pb-3">
          <CardTitle>Keamanan</CardTitle>
          <CardDescription>
            Ubah password akun Anda. Sesi lain akan dikeluarkan dan Anda
            menerima notifikasi keamanan.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-5 pb-5">
          <ChangePasswordForm />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="px-5 pt-5 pb-3">
          <CardTitle>Notifikasi</CardTitle>
          <CardDescription>
            Pilih notifikasi dalam aplikasi yang ingin Anda terima. Jenis
            baru (booking, pembayaran) akan muncul di sini saat modulnya
            tersedia.
          </CardDescription>
        </CardHeader>
        <CardContent className="divide-y divide-border px-5 pb-5">
          <NotificationPreferenceToggle
            type={NOTIFICATION_TYPES.OWNER_CONTACTED}
            label="Pencari menghubungi lewat WhatsApp"
            description="Dikirim saat pencari kost menekan tombol WhatsApp pada kost Anda."
            initialEnabled={contactedEnabled}
          />
          <SecurityNotificationRow />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="px-5 pt-5 pb-3">
          <CardTitle>Privasi</CardTitle>
          <CardDescription>
            Kontrol visibilitas kontak Anda pada halaman publik.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-5 pb-5">
          <WhatsAppPrivacyToggle
            initialEnabled={settings.showWhatsAppContact}
            phoneKnown={Boolean(settings.phone)}
          />
        </CardContent>
      </Card>
    </div>
  );
}

export default async function OwnerSettingsPage() {
  const user = await requireRole(ROLES.OWNER);

  return (
    <PageStack>
      <PageHeader
        title="Pengaturan"
        description="Kelola akun, keamanan, notifikasi, dan privasi akun pemilik Anda."
      />
      <Suspense fallback={<SettingsSkeleton />}>
        <SettingsSection userId={user.id} />
      </Suspense>
    </PageStack>
  );
}
