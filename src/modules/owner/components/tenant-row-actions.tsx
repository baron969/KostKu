"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { CircleAlert, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/feedback";
import { Modal } from "@/components/ui/modal";
import {
  deleteLeaseAction,
  setLeaseStatusAction,
} from "@/modules/owner/actions/tenant.actions";

export function TenantLeaseActions({
  leaseId,
  status,
}: {
  leaseId: string;
  status: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackOk, setFeedbackOk] = useState(true);

  const run = (action: () => Promise<{ ok: boolean; message: string }>) => {
    startTransition(async () => {
      const result = await action();
      setFeedback(result.message);
      setFeedbackOk(result.ok);
      if (result.ok) router.refresh();
    });
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {status === "ACTIVE" ? (
          <>
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() =>
                run(() => setLeaseStatusAction(leaseId, "COMPLETED"))
              }
            >
              Tandai selesai
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() =>
                run(() => setLeaseStatusAction(leaseId, "TERMINATED"))
              }
            >
              Akhiri sewa
            </Button>
          </>
        ) : (
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={() => run(() => setLeaseStatusAction(leaseId, "ACTIVE"))}
          >
            Aktifkan kembali
          </Button>
        )}

        <Button
          type="button"
          variant="outline"
          leadingIcon={<Trash2 strokeWidth={1.5} aria-hidden="true" />}
          disabled={pending}
          onClick={() => {
            setFeedback(null);
            setConfirmOpen(true);
          }}
        >
          Hapus data
        </Button>
      </div>

      {feedback ? (
        <p
          role="status"
          className={
            feedbackOk
              ? "text-xs text-success-foreground"
              : "text-xs text-danger-foreground"
          }
        >
          {feedback}
        </p>
      ) : null}

      <Modal
        open={confirmOpen}
        onClose={() => {
          if (!pending) setConfirmOpen(false);
        }}
        title="Hapus data penghuni?"
        description="Catatan sewa ini akan dihapus permanen."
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
              isLoading={pending}
              loadingLabel="Menghapus"
              disabled={pending}
              onClick={() =>
                run(async () => {
                  const result = await deleteLeaseAction(leaseId);
                  if (result.ok) {
                    setConfirmOpen(false);
                    router.push("/owner/tenants");
                  }
                  return result;
                })
              }
            >
              Hapus data
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-sm leading-relaxed text-muted-foreground">
            Akun penghuni tidak ikut terhapus. Bila catatan ini sudah
            memiliki tagihan, penghapusan akan ditolak — gunakan Akhiri sewa
            sebagai gantinya agar riwayat tetap utuh.
          </p>
          {feedback && !feedbackOk ? (
            <Alert tone="danger" icon={<CircleAlert strokeWidth={1.5} />}>
              {feedback}
            </Alert>
          ) : null}
        </div>
      </Modal>
    </div>
  );
}
