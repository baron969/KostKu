"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  CircleAlert,
  CircleCheck,
  ExternalLink,
  Plus,
  Trash2,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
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
import { Select } from "@/components/ui/select";
import {
  createPropertyAction,
  updatePropertyAction,
} from "@/modules/owner/actions/property.actions";
import {
  BOARDING_LABEL,
  PROPERTY_STATUS,
} from "@/modules/owner/lib/format";
import type { PropertyStatus } from "@/generated/prisma/enums";

export type PropertyFormValues = {
  id?: string;
  name: string;
  description: string;
  address: string;
  districtId: string;
  boardingType: string;
  status?: PropertyStatus;
  slug?: string;
  facilityIds?: string[];
  rules?: { title: string; description: string; isActive: boolean }[];
};

type RuleDraft = { title: string; description: string; isActive: boolean };

export function PropertyForm({
  mode,
  districts,
  facilities = [],
  property,
}: {
  mode: "create" | "edit";
  districts: { id: string; name: string }[];
  facilities?: { id: string; name: string }[];
  property?: PropertyFormValues;
}) {
  const [state, formAction, pending] = useActionState(
    mode === "create" ? createPropertyAction : updatePropertyAction,
    null,
  );

  const errors = state && !state.ok ? state.fieldErrors : undefined;
  const status = property?.status ? PROPERTY_STATUS[property.status] : null;
  const [ruleRows, setRuleRows] = useState<RuleDraft[]>(
    property?.rules && property.rules.length > 0
      ? property.rules
      : [{ title: "", description: "", isActive: true }],
  );
  const updateRule = (index: number, patch: Partial<RuleDraft>) =>
    setRuleRows((rows) =>
      rows.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    );

  return (
    <form action={formAction} className="grid gap-5 lg:grid-cols-3">
      {property?.id ? (
        <input type="hidden" name="id" value={property.id} />
      ) : null}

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
            <CardTitle>Informasi properti</CardTitle>
            <CardDescription>
              Nama dan deskripsi yang akan dilihat calon penghuni di katalog.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 px-5 pb-5">
            <Field
              label="Nama properti"
              error={errors?.name?.[0]}
              hint="Contoh: Kost Putri Cendana"
              required
            >
              {(fieldProps) => (
                <Input
                  {...fieldProps}
                  name="name"
                  defaultValue={property?.name ?? ""}
                  maxLength={191}
                  autoComplete="off"
                />
              )}
            </Field>

            <Field
              label="Deskripsi"
              error={errors?.description?.[0]}
              hint="Jelaskan suasana, fasilitas utama, dan lingkungan sekitar. Minimal 40 karakter."
              required
            >
              {(fieldProps) => (
                <Textarea
                  {...fieldProps}
                  name="description"
                  defaultValue={property?.description ?? ""}
                  rows={7}
                  maxLength={5000}
                />
              )}
            </Field>

            <Field
              label="Tipe kost"
              error={errors?.boardingType?.[0]}
              required
            >
              {(fieldProps) => (
                <Select
                  {...fieldProps}
                  name="boardingType"
                  placeholder="Pilih tipe kost"
                  defaultValue={property?.boardingType ?? ""}
                >
                  <option value="FEMALE">{BOARDING_LABEL.FEMALE}</option>
                  <option value="MALE">{BOARDING_LABEL.MALE}</option>
                  <option value="MIXED">{BOARDING_LABEL.MIXED}</option>
                </Select>
              )}
            </Field>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-5 pt-5 pb-3">
            <CardTitle>Lokasi</CardTitle>
            <CardDescription>
              Kecamatan dan alamat membantu pencari kost menemukan properti
              Anda.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 px-5 pb-5">
            <Field
              label="Kecamatan"
              error={errors?.districtId?.[0]}
              required
            >
              {(fieldProps) => (
                <Select
                  {...fieldProps}
                  name="districtId"
                  placeholder="Pilih kecamatan"
                  defaultValue={property?.districtId ?? ""}
                >
                  {districts.map((district) => (
                    <option key={district.id} value={district.id}>
                      {district.name}
                    </option>
                  ))}
                </Select>
              )}
            </Field>

            <Field
              label="Alamat lengkap"
              error={errors?.address?.[0]}
              hint="Sertakan nama jalan, nomor, dan kelurahan."
              required
            >
              {(fieldProps) => (
                <Textarea
                  {...fieldProps}
                  name="address"
                  defaultValue={property?.address ?? ""}
                  rows={3}
                  maxLength={500}
                />
              )}
            </Field>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-5 pt-5 pb-3">
            <CardTitle>Fasilitas</CardTitle>
            <CardDescription>
              Fasilitas bersama properti yang tampil di katalog dan halaman
              detail.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 px-5 pb-5">
            {facilities.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {facilities.map((facility) => (
                  <label
                    key={facility.id}
                    className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-border bg-surface px-3 text-sm text-foreground transition-colors duration-150 hover:border-border-strong focus-within:outline-none focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background has-checked:border-primary has-checked:bg-primary-soft"
                  >
                    <input
                      type="checkbox"
                      name="facilities"
                      value={facility.id}
                      defaultChecked={Boolean(
                        property?.facilityIds?.includes(facility.id),
                      )}
                      className="size-4 shrink-0 cursor-pointer accent-terra"
                    />
                    {facility.name}
                  </label>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Belum ada fasilitas yang tersedia untuk dipilih.
              </p>
            )}
            {errors?.facilities?.[0] ? (
              <p className="text-sm text-danger-foreground">
                {errors.facilities[0]}
              </p>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-5 pt-5 pb-3">
            <CardTitle>Peraturan kost</CardTitle>
            <CardDescription>
              Aturan yang berlaku untuk penghuni. Baris yang tidak diisi
              diabaikan; hapus baris berarti peraturannya dihapus saat
              disimpan.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 px-5 pb-5">
            {ruleRows.map((row, index) => (
              <div
                key={index}
                className="space-y-3 rounded-md border border-border p-4"
              >
                <div>
                  <label
                    htmlFor={`rule-title-${index}`}
                    className="text-sm font-medium text-foreground"
                  >
                    Judul peraturan
                  </label>
                  <Input
                    id={`rule-title-${index}`}
                    name={`ruleTitle_${index}`}
                    value={row.title}
                    onChange={(event) =>
                      updateRule(index, { title: event.target.value })
                    }
                    placeholder="Contoh: Jam malam"
                    maxLength={191}
                    className="mt-2"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`rule-description-${index}`}
                    className="text-sm font-medium text-foreground"
                  >
                    Deskripsi
                  </label>
                  <Textarea
                    id={`rule-description-${index}`}
                    name={`ruleDescription_${index}`}
                    value={row.description}
                    onChange={(event) =>
                      updateRule(index, { description: event.target.value })
                    }
                    placeholder="Jelaskan aturan ini untuk penghuni."
                    rows={2}
                    maxLength={2000}
                    className="mt-2"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-foreground">
                    <input
                      type="checkbox"
                      name={`ruleActive_${index}`}
                      checked={row.isActive}
                      onChange={(event) =>
                        updateRule(index, { isActive: event.target.checked })
                      }
                      className="size-4 shrink-0 cursor-pointer accent-terra"
                    />
                    Berlaku (tampil ke calon penghuni)
                  </label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    leadingIcon={<Trash2 strokeWidth={1.5} aria-hidden="true" />}
                    onClick={() =>
                      setRuleRows((rows) =>
                        rows.length <= 1
                          ? [{ title: "", description: "", isActive: true }]
                          : rows.filter((_, i) => i !== index),
                      )
                    }
                  >
                    Hapus baris
                  </Button>
                </div>
              </div>
            ))}

            <Button
              type="button"
              variant="outline"
              leadingIcon={<Plus strokeWidth={1.5} aria-hidden="true" />}
              onClick={() =>
                setRuleRows((rows) => [
                  ...rows,
                  { title: "", description: "", isActive: true },
                ])
              }
            >
              Tambah peraturan
            </Button>

            {errors?.rules?.map((message) => (
              <p key={message} className="text-sm text-danger-foreground">
                {message}
              </p>
            ))}
          </CardContent>
        </Card>

        <div className="flex flex-wrap items-center gap-2">
          {mode === "create" ? (
            <>
              <Button
                type="submit"
                name="intent"
                value="draft"
                variant="secondary"
                isLoading={pending}
                loadingLabel="Menyimpan"
              >
                Simpan sebagai draft
              </Button>
              <Button
                type="submit"
                name="intent"
                value="publish"
                isLoading={pending}
                loadingLabel="Mempublikasikan"
              >
                Publikasikan
              </Button>
            </>
          ) : (
            <Button
              type="submit"
              isLoading={pending}
              loadingLabel="Menyimpan"
            >
              Simpan perubahan
            </Button>
          )}
          <Button asChild variant="ghost">
            <Link href="/owner/properties">Batal</Link>
          </Button>
        </div>
      </div>

      <aside className="space-y-5">
        {property?.status && status ? (
          <Card>
            <CardHeader className="px-5 pt-5 pb-3">
              <CardTitle>Status publikasi</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 px-5 pb-5">
              <Badge tone={status.tone} withDot>
                {status.label}
              </Badge>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {property.status === "PUBLISHED"
                  ? "Properti tampil di katalog publik dan dapat ditemukan pencari kost."
                  : property.status === "DRAFT"
                    ? "Properti belum tampil di katalog. Publikasikan dari halaman daftar properti setelah data lengkap."
                    : "Properti disembunyikan dari katalog tanpa menghapus data atau riwayatnya."}
              </p>
              {property.slug ? (
                <div className="space-y-1.5 border-t border-border pt-3">
                  <p className="text-xs text-muted-foreground">Tautan publik</p>
                  <p className="truncate font-mono text-xs text-foreground">
                    /kost/{property.slug}
                  </p>
                  {property.status === "PUBLISHED" ? (
                    <Link
                      href={`/kost/${property.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-terra-text underline decoration-terra/40 underline-offset-4 hover:decoration-terra"
                    >
                      Lihat halaman publik
                      <ExternalLink
                        className="size-3.5"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    </Link>
                  ) : null}
                </div>
              ) : null}
            </CardContent>
          </Card>
        ) : null}

        <Card variant="muted">
          <CardHeader className="px-5 pt-5 pb-3">
            <CardTitle className="text-sm">Sebelum publikasi</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            <ul className="space-y-2 text-sm leading-relaxed text-muted-foreground">
              <li>Nama properti dan deskripsi yang jelas</li>
              <li>Alamat lengkap dan kecamatan</li>
              <li>Tipe kost sesuai penghuni yang diterima</li>
              <li>Fasilitas dan peraturan yang jelas</li>
            </ul>
            <p className="mt-3 border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">
              Kamar, harga per durasi, dan unit dikelola di halaman Kamar.
              Foto properti dikelola pada bagian Foto di halaman ini (setelah
              properti dibuat).
              {property?.id ? (
                <>
                  {" "}
                  <Link
                    href={`/owner/rooms?propertyId=${property.id}`}
                    className="font-medium text-terra-text underline decoration-terra/40 underline-offset-4 hover:decoration-terra"
                  >
                    Buka halaman Kamar
                  </Link>
                </>
              ) : null}
            </p>
          </CardContent>
        </Card>
      </aside>
    </form>
  );
}
