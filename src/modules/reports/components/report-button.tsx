"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { CircleAlert, CircleCheck, Flag } from "lucide-react";

import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Alert } from "@/components/ui/feedback";
import { Input, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { createReportAction } from "@/modules/reports/actions/report.actions";
import { REPORT_CATEGORIES } from "@/modules/reports/lib/report-options";

const triggerClass =
  "mt-2 flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md px-4 text-sm font-medium text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/**
 * The dialog is its own component mounted only while open, so the form's
 * action state (including a previous success) resets on every open.
 */
function ReportDialog({
  propertyId,
  propertyName,
  onClose,
}: {
  propertyId: string;
  propertyName: string;
  onClose: () => void;
}) {
  const [state, formAction, pending] = useActionState(
    createReportAction,
    null,
  );
  const errors = state && !state.ok ? state.fieldErrors : undefined;

  return (
    <Modal
      open
      onClose={onClose}
      title="Laporkan kost ini"
      description={`${propertyName} — laporan Anda diteruskan ke tim peninjau platform.`}
      footer={
        state?.ok ? (
          <Button type="button" onClick={onClose}>
            Selesai
          </Button>
        ) : (
          <>
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              disabled={pending}
            >
              Batal
            </Button>
            <Button
              type="submit"
              form="report-form"
              isLoading={pending}
              loadingLabel="Mengirim"
            >
              Kirim laporan
            </Button>
          </>
        )
      }
    >
      {state?.ok ? (
        <Alert tone="success" icon={<CircleCheck strokeWidth={1.5} />}>
          {state.message}
        </Alert>
      ) : (
        <form id="report-form" action={formAction} className="space-y-4" noValidate>
          <input type="hidden" name="propertyId" value={propertyId} />

          {state && !state.ok ? (
            <Alert tone="danger" icon={<CircleAlert strokeWidth={1.5} />}>
              {state.message}
            </Alert>
          ) : null}

          <Field label="Kategori masalah" error={errors?.category?.[0]} required>
            {(fieldProps) => (
              <Select
                {...fieldProps}
                name="category"
                placeholder="Pilih kategori"
                defaultValue=""
              >
                {REPORT_CATEGORIES.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </Select>
            )}
          </Field>

          <Field
            label="Judul laporan"
            error={errors?.title?.[0]}
            hint="Opsional. Bila kosong, judul memakai nama kategori."
            optionalLabel="opsional"
          >
            {(fieldProps) => (
              <Input
                {...fieldProps}
                name="title"
                maxLength={191}
                placeholder="Contoh: Foto kamar tidak sesuai dengan kondisi asli"
              />
            )}
          </Field>

          <Field
            label="Deskripsi masalah"
            error={errors?.description?.[0]}
            hint="Ceritakan masalahnya dengan jelas, minimal 10 karakter."
            required
          >
            {(fieldProps) => (
              <Textarea
                {...fieldProps}
                name="description"
                rows={4}
                maxLength={5000}
              />
            )}
          </Field>

          <Field
            label="Bukti (opsional)"
            error={errors?.attachments?.[0]}
            hint="Maksimal 3 berkas JPG, PNG, atau WebP, 5 MB per berkas."
            optionalLabel="opsional"
          >
            {(fieldProps) => (
              <Input
                {...fieldProps}
                type="file"
                name="attachments"
                multiple
                accept="image/jpeg,image/png,image/webp"
                className="text-sm"
              />
            )}
          </Field>
        </form>
      )}
    </Modal>
  );
}

export function ReportButton({
  propertyId,
  propertyName,
  slug,
  isTenant,
}: {
  propertyId: string;
  propertyName: string;
  slug: string;
  /** Only signed-in tenants can submit (the schema requires a reporter). */
  isTenant: boolean;
}) {
  const [open, setOpen] = useState(false);

  if (!isTenant) {
    return (
      <Link
        href={`/login?redirectTo=${encodeURIComponent(`/kost/${slug}`)}`}
        className={cn(triggerClass, "no-underline")}
      >
        <Flag strokeWidth={1.5} aria-hidden="true" className="size-4" />
        Laporkan kost ini
      </Link>
    );
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={triggerClass}>
        <Flag strokeWidth={1.5} aria-hidden="true" className="size-4" />
        Laporkan kost ini
      </button>
      {open ? (
        <ReportDialog
          propertyId={propertyId}
          propertyName={propertyName}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </>
  );
}
