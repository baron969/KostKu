"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { CircleAlert, CircleCheck, ShieldOff, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Alert } from "@/components/ui/feedback";
import { Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { setUserStatusAction } from "@/modules/admin/actions/admin.actions";

export function UserStatusActions({
  userId,
  name,
  status,
}: {
  userId: string;
  name: string;
  status: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackOk, setFeedbackOk] = useState(true);

  const suspending = status === "ACTIVE";

  const confirm = () => {
    startTransition(async () => {
      const result = await setUserStatusAction(
        userId,
        suspending ? "SUSPENDED" : "ACTIVE",
        reason,
      );
      setFeedbackOk(result.ok);
      setFeedback(result.message);
      if (result.ok) {
        setConfirmOpen(false);
        setReason("");
        router.refresh();
      }
    });
  };

  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant={suspending ? "danger" : "outline"}
        leadingIcon={
          suspending ? (
            <ShieldOff strokeWidth={1.5} aria-hidden="true" />
          ) : (
            <ShieldCheck strokeWidth={1.5} aria-hidden="true" />
          )
        }
        disabled={pending}
        onClick={() => {
          setFeedback(null);
          setConfirmOpen(true);
        }}
      >
        {suspending ? "Nonaktifkan akun" : "Aktifkan kembali"}
      </Button>

      {feedback ? (
        <Alert
          tone={feedbackOk ? "success" : "danger"}
          icon={
            feedbackOk ? (
              <CircleCheck strokeWidth={1.5} />
            ) : (
              <CircleAlert strokeWidth={1.5} />
            )
          }
        >
          {feedback}
        </Alert>
      ) : null}

      <Modal
        open={confirmOpen}
        onClose={() => {
          if (!pending) setConfirmOpen(false);
        }}
        title={suspending ? "Nonaktifkan akun?" : "Aktifkan kembali akun?"}
        description={
          suspending
            ? `${name} tidak akan dapat masuk sampai diaktifkan kembali. Sesi yang berjalan langsung tertolak.`
            : `${name} akan dapat masuk kembali setelah statusnya diaktifkan.`
        }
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
              variant={suspending ? "danger" : "primary"}
              onClick={confirm}
              disabled={pending || reason.trim() === ""}
              isLoading={pending}
              loadingLabel="Menyimpan"
            >
              {suspending ? "Nonaktifkan akun" : "Aktifkan kembali"}
            </Button>
          </>
        }
      >
        <Field
          label="Alasan"
          hint="Alasan tercatat di audit log dan diteruskan kepada pengguna."
          required
        >
          {(fieldProps) => (
            <Textarea
              {...fieldProps}
              rows={3}
              maxLength={2000}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Contoh: Beberapa laporan pelanggaran yang terbukti."
            />
          )}
        </Field>
      </Modal>
    </div>
  );
}
