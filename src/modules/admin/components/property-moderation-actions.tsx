"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Archive, CircleAlert, CircleCheck, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Alert } from "@/components/ui/feedback";
import { Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { setPropertyModerationAction } from "@/modules/admin/actions/admin.actions";

export function PropertyModerationActions({
  propertyId,
  propertyName,
  status,
}: {
  propertyId: string;
  propertyName: string;
  status: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackOk, setFeedbackOk] = useState(true);

  const archiving = status !== "ARCHIVED";

  const confirm = () => {
    startTransition(async () => {
      const result = await setPropertyModerationAction(
        propertyId,
        archiving ? "ARCHIVED" : "PUBLISHED",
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
        variant={archiving ? "danger" : "outline"}
        leadingIcon={
          archiving ? (
            <Archive strokeWidth={1.5} aria-hidden="true" />
          ) : (
            <RotateCcw strokeWidth={1.5} aria-hidden="true" />
          )
        }
        disabled={pending}
        onClick={() => {
          setFeedback(null);
          setConfirmOpen(true);
        }}
      >
        {archiving ? "Arsipkan properti" : "Kembalikan ke katalog"}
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
        title={archiving ? "Arsipkan properti?" : "Kembalikan properti?"}
        description={
          archiving
            ? `"${propertyName}" akan disembunyikan dari katalog. Data properti tidak diubah dan pemilik menerima alasan ini.`
            : `"${propertyName}" akan tampil kembali di katalog publik.`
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
              variant={archiving ? "danger" : "primary"}
              onClick={confirm}
              disabled={pending || (archiving && reason.trim() === "")}
              isLoading={pending}
              loadingLabel="Menyimpan"
            >
              {archiving ? "Arsipkan properti" : "Kembalikan ke katalog"}
            </Button>
          </>
        }
      >
        <Field
          label="Alasan"
          hint={
            archiving
              ? "Wajib diisi. Alasan tercatat di audit log dan diteruskan kepada pemilik."
              : "Opsional. Bila diisi, alasan tercatat di audit log dan diteruskan kepada pemilik."
          }
          required={archiving}
        >
          {(fieldProps) => (
            <Textarea
              {...fieldProps}
              rows={3}
              maxLength={2000}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Contoh: Foto dan harga terbukti tidak sesuai setelah laporan diverifikasi."
            />
          )}
        </Field>
      </Modal>
    </div>
  );
}
