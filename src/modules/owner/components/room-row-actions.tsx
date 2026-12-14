"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { CircleAlert, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/feedback";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import {
  deleteRoomAction,
  setRoomUnitStatusAction,
} from "@/modules/owner/actions/room.actions";
import type { OwnerActionResult } from "@/modules/owner/actions/property.actions";

export function DeleteRoomButton({ room }: { room: { id: string; name: string } }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [feedback, setFeedback] = useState<OwnerActionResult | null>(null);

  const confirmDelete = () => {
    startTransition(async () => {
      const result = await deleteRoomAction(room.id);
      setFeedback(result);
      if (result.ok) {
        setConfirmOpen(false);
        router.refresh();
      }
    });
  };

  return (
    <div className="flex flex-col items-end gap-1.5">
      <Button
        type="button"
        variant="outline"
        leadingIcon={<Trash2 strokeWidth={1.5} aria-hidden="true" />}
        onClick={() => {
          setFeedback(null);
          setConfirmOpen(true);
        }}
      >
        Hapus kamar
      </Button>

      {feedback ? (
        <p
          role="status"
          className={
            feedback.ok
              ? "text-xs text-success-foreground"
              : "text-xs text-danger-foreground"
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
        title="Hapus kamar?"
        description={`${room.name} akan dihapus permanen, termasuk opsi harga dan unitnya.`}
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
              Hapus kamar
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-sm leading-relaxed text-muted-foreground">
            Jika kamar sudah pernah menerima booking atau sewa, penghapusan
            akan ditolak dan riwayatnya tetap aman.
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

export function RoomUnitStatusControl({
  unit,
}: {
  unit: { id: string; unitCode: string; status: string };
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState(unit.status);
  const [feedback, setFeedback] = useState<string | null>(null);

  const save = () => {
    startTransition(async () => {
      const result = await setRoomUnitStatusAction(unit.id, status);
      setFeedback(result.message);
      if (result.ok) router.refresh();
    });
  };

  return (
    <div className="flex items-center gap-2">
      <label className="sr-only" htmlFor={`unit-status-${unit.id}`}>
        Status unit {unit.unitCode}
      </label>
      <Select
        id={`unit-status-${unit.id}`}
        value={status}
        onChange={(event) => {
          setStatus(event.target.value);
          setFeedback(null);
        }}
        className="w-36"
      >
        <option value="ACTIVE">Aktif</option>
        <option value="MAINTENANCE">Perawatan</option>
        <option value="INACTIVE">Nonaktif</option>
      </Select>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={save}
        disabled={pending || status === unit.status}
        isLoading={pending}
        loadingLabel="Menyimpan"
      >
        Simpan
      </Button>
      {feedback ? (
        <span role="status" className="text-xs text-muted-foreground">
          {feedback}
        </span>
      ) : null}
    </div>
  );
}
