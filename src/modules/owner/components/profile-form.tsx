"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState, useTransition } from "react";
import { CircleAlert, CircleCheck, Trash2, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Alert } from "@/components/ui/feedback";
import { Input, Textarea } from "@/components/ui/input";
import {
  removeOwnerAvatarAction,
  updateOwnerProfileAction,
} from "@/modules/owner/actions/profile.actions";

export type OwnerProfileFormData = {
  name: string;
  email: string;
  phone: string | null;
  showWhatsAppContact: boolean;
  image: string | null;
  address: string | null;
  birthDate: string | null;
  memberSince: string;
  roleLabel: string;
};

export function OwnerProfileForm({ profile }: { profile: OwnerProfileFormData }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(
    updateOwnerProfileAction,
    null,
  );
  const [removing, startRemove] = useTransition();
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  const errors = state && !state.ok ? state.fieldErrors : undefined;
  const image = preview ?? profile.image;
  const initial = profile.name.trim().charAt(0).toUpperCase() || "?";

  const removePhoto = () => {
    startRemove(async () => {
      const result = await removeOwnerAvatarAction();
      if (result.ok) {
        setPreview(null);
        router.refresh();
      }
    });
  };

  return (
    <form action={formAction} className="grid gap-5 lg:grid-cols-3">
      <div className="space-y-5 lg:col-span-2">
        {state && !state.ok ? (
          <Alert tone="danger" icon={<CircleAlert strokeWidth={1.5} />}>
            {state.message}
          </Alert>
        ) : null}

        {state?.ok ? (
          <Alert tone="success" icon={<CircleCheck strokeWidth={1.5} />}>
            {state.message}
          </Alert>
        ) : null}

        <Card>
          <CardHeader className="px-5 pt-5 pb-3">
            <CardTitle>Data pribadi</CardTitle>
            <CardDescription>
              Nama dan nomor telepon yang digunakan untuk berkomunikasi dengan
              calon penghuni.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5 px-5 pb-5 sm:grid-cols-2">
            <Field label="Nama lengkap" error={errors?.name?.[0]} required>
              {(fieldProps) => (
                <Input
                  {...fieldProps}
                  name="name"
                  defaultValue={profile.name}
                  maxLength={100}
                  autoComplete="name"
                />
              )}
            </Field>

            <Field
              label="Nomor telepon"
              error={errors?.phone?.[0]}
              hint="Dipakai untuk dihubungi calon penghuni."
              optionalLabel="opsional"
            >
              {(fieldProps) => (
                <Input
                  {...fieldProps}
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  defaultValue={profile.phone ?? ""}
                  maxLength={32}
                  autoComplete="tel"
                  placeholder="081234567890"
                />
              )}
            </Field>

            <div className="sm:col-span-2">
              <Field
                label="Tombol WhatsApp di halaman kost"
                hint="Bila tidak diaktifkan, tombol kontak tidak muncul di halaman kost Anda. Nomor tetap tersimpan untuk keperluan akun."
              >
                {(fieldProps) => (
                  <span className="flex items-center gap-2.5">
                    <input
                      {...fieldProps}
                      type="checkbox"
                      name="showWhatsAppContact"
                      defaultChecked={profile.showWhatsAppContact}
                      className="size-4 shrink-0 accent-terra"
                    />
                    <span className="text-sm text-foreground">
                      Izinkan pencari menghubungi saya lewat WhatsApp
                    </span>
                  </span>
                )}
              </Field>
            </div>

            <Field label="Email" hint="Email akun tidak dapat diubah di sini.">
              {(fieldProps) => (
                <Input
                  {...fieldProps}
                  type="email"
                  value={profile.email}
                  readOnly
                  aria-required={undefined}
                />
              )}
            </Field>

            <Field label="Terdaftar sejak">
              {(fieldProps) => (
                <Input
                  {...fieldProps}
                  value={profile.memberSince}
                  readOnly
                  aria-required={undefined}
                />
              )}
            </Field>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-5 pt-5 pb-3">
            <CardTitle>Informasi lainnya</CardTitle>
            <CardDescription>
              Data ini membantu Anda mengelola profil, tidak ditampilkan
              sebagai kontak publik.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 px-5 pb-5">
            <Field
              label="Alamat"
              error={errors?.address?.[0]}
              optionalLabel="opsional"
            >
              {(fieldProps) => (
                <Textarea
                  {...fieldProps}
                  name="address"
                  defaultValue={profile.address ?? ""}
                  rows={3}
                  maxLength={500}
                  autoComplete="street-address"
                />
              )}
            </Field>

            <div className="sm:max-w-56">
              <Field
                label="Tanggal lahir"
                error={errors?.birthDate?.[0]}
                optionalLabel="opsional"
              >
                {(fieldProps) => (
                  <Input
                    {...fieldProps}
                    name="birthDate"
                    type="date"
                    defaultValue={profile.birthDate ?? ""}
                    max={new Date().toISOString().slice(0, 10)}
                  />
                )}
              </Field>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="submit" isLoading={pending} loadingLabel="Menyimpan">
            Simpan perubahan
          </Button>
          <p className="text-xs text-muted-foreground">
            Perubahan langsung berlaku setelah disimpan.
          </p>
        </div>
      </div>

      <aside className="space-y-5">
        <Card>
          <CardHeader className="px-5 pt-5 pb-3">
            <CardTitle>Foto profil</CardTitle>
            <CardDescription>
              JPG, PNG, atau WEBP. Maksimal 2 MB.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 px-5 pb-5">
            <div className="flex items-center gap-4">
              <div
                role="img"
                aria-label={`Foto profil ${profile.name}`}
                className="flex size-20 shrink-0 items-center justify-center rounded-full bg-surface-muted bg-cover bg-center text-xl font-medium text-muted-foreground"
                style={
                  image
                    ? { backgroundImage: `url("${image}")` }
                    : undefined
                }
              >
                {image ? null : initial}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">
                  {profile.name}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {profile.roleLabel}
                </p>
              </div>
            </div>

            <Field
              label="Ganti foto"
              error={errors?.photo?.[0]}
              optionalLabel="opsional"
            >
              {(fieldProps) => (
                <Input
                  {...fieldProps}
                  type="file"
                  name="photo"
                  accept="image/jpeg,image/png,image/webp"
                  className="text-sm"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    setPreview(file ? URL.createObjectURL(file) : null);
                  }}
                />
              )}
            </Field>

            {profile.image ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={removePhoto}
                disabled={removing || pending}
                leadingIcon={<Trash2 strokeWidth={1.5} />}
              >
                {removing ? "Menghapus…" : "Hapus foto"}
              </Button>
            ) : (
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Upload
                  className="size-3.5"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                Foto membantu calon penghuni mengenali pemilik properti.
              </p>
            )}
          </CardContent>
        </Card>

        <Card variant="muted">
          <CardContent className="px-5 py-4">
            <p className="text-xs leading-relaxed text-muted-foreground">
              Akun ini terdaftar sebagai pemilik kost. Perubahan nama akan
              terlihat di seluruh dashboard dan pada informasi properti.
            </p>
          </CardContent>
        </Card>
      </aside>
    </form>
  );
}
