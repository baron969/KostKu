"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  Archive,
  CircleAlert,
  FilePenLine,
  Globe,
  Pencil,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dropdown, DropdownItem, DropdownSeparator, DropdownTriggerButton } from "@/components/ui/dropdown";
import { Alert } from "@/components/ui/feedback";
import { Modal } from "@/components/ui/modal";
import {
  deletePropertyAction,
  setPropertyStatusAction,
  type OwnerActionResult,
} from "@/modules/owner/actions/property.actions";
import type { PropertyStatus } from "@/generated/prisma/enums";

export function PropertyRowActions({
  property,
}: {
  property: { id: string; name: string; status: PropertyStatus };
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [feedback, setFeedback] = useState<OwnerActionResult | null>(null);

  const changeStatus = (status: PropertyStatus) => {
    startTransition(async () => {
      const result = await setPropertyStatusAction(property.id, status);
      setFeedback(result);
      if (result.ok) router.refresh();
    });
  };

  const confirmDelete = () => {
    startTransition(async () => {
      const result = await deletePropertyAction(property.id);
      setFeedback(result);

      if (result.ok) {
        setConfirmOpen(false);
        router.refresh();
      }
    });
  };

  return (
    <div className="flex flex-col items-end gap-1.5">
      <Dropdown
        align="end"
        trigger={(triggerProps) => (
          <DropdownTriggerButton
            {...triggerProps}
            label={`Kelola ${property.name}`}
          >
            Kelola
          </DropdownTriggerButton>
        )}
      >
        <DropdownItem onSelect={() => router.push(`/owner/properties/${property.id}/edit`)}>
          <Pencil strokeWidth={1.5} aria-hidden="true" />
          Edit properti
        </DropdownItem>

        <DropdownSeparator />

        {property.status !== "PUBLISHED" ? (
          <DropdownItem onSelect={() => changeStatus("PUBLISHED")}>
            <Globe strokeWidth={1.5} aria-hidden="true" />
            Publikasikan
          </DropdownItem>
        ) : null}

        {property.status !== "ARCHIVED" ? (
          <DropdownItem onSelect={() => changeStatus("ARCHIVED")}>
            <Archive strokeWidth={1.5} aria-hidden="true" />
            Nonaktifkan
          </DropdownItem>
        ) : null}

        {property.status !== "DRAFT" ? (
          <DropdownItem onSelect={() => changeStatus("DRAFT")}>
            <FilePenLine strokeWidth={1.5} aria-hidden="true" />
            Jadikan draft
          </DropdownItem>
        ) : null}

        <DropdownSeparator />

        <DropdownItem destructive onSelect={() => setConfirmOpen(true)}>
          <Trash2 strokeWidth={1.5} aria-hidden="true" />
          Hapus properti
        </DropdownItem>
      </Dropdown>

      {feedback ? (
        <p
          role="status"
          className={
            feedback.ok
              ? "max-w-64 text-right text-xs leading-relaxed text-success-foreground"
              : "max-w-64 text-right text-xs leading-relaxed text-danger-foreground"
          }
        >
          {feedback.message}
        </p>
      ) : null}

      <Modal
        open={confirmOpen}
        onClose={() => {
          if (!pending) setConfirmOpen(false);
        }}
        title="Hapus properti?"
        description={`${property.name} akan dihapus permanen, termasuk data kamar dan fotonya.`}
        size="sm"
        footer={
          <>
            <Button
              variant="ghost"
              onClick={() => setConfirmOpen(false)}
              disabled={pending}
            >
              Batal
            </Button>
            <Button
              variant="danger"
              onClick={confirmDelete}
              isLoading={pending}
              loadingLabel="Menghapus"
            >
              Hapus properti
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-sm leading-relaxed text-muted-foreground">
            Jika properti sudah pernah menerima booking, sewa, ulasan, atau
            laporan, penghapusan akan ditolak dan data riwayat tetap aman.
            Gunakan <span className="font-medium text-foreground">Nonaktifkan</span>{" "}
            untuk menyembunyikannya dari katalog.
          </p>

          {feedback && !feedback.ok ? (
            <Alert tone="danger" icon={<CircleAlert strokeWidth={1.5} />}>
              {feedback.message}
            </Alert>
          ) : null}
        </div>
      </Modal>
    </div>
  );
}
