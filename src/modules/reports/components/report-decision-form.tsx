"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { CircleAlert, CircleCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Alert } from "@/components/ui/feedback";
import { Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { setReportStatusAction } from "@/modules/reports/actions/report.actions";
import { REPORT_STATUS_META } from "@/modules/reports/lib/report-options";
import type { ReportStatus } from "@/generated/prisma/enums";

const DECISION_STATUSES: ReportStatus[] = [
  "IN_PROGRESS",
  "RESOLVED",
  "CLOSED",
];

export function ReportDecisionForm({
  reportId,
  currentStatus,
}: {
  reportId: string;
  currentStatus: ReportStatus;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState<ReportStatus>(
    currentStatus === "OPEN" ? "IN_PROGRESS" : currentStatus,
  );
  const [note, setNote] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackOk, setFeedbackOk] = useState(true);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const result = await setReportStatusAction(reportId, status, note);
      setFeedbackOk(result.ok);
      setFeedback(result.message);
      if (result.ok) {
        setNote("");
        router.refresh();
      }
    });
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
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

      <Field label="Status hasil tinjauan" required>
        {(fieldProps) => (
          <Select
            {...fieldProps}
            value={status}
            onChange={(event) => setStatus(event.target.value as ReportStatus)}
          >
            {DECISION_STATUSES.map((value) => (
              <option key={value} value={value}>
                {REPORT_STATUS_META[value].label}
              </option>
            ))}
          </Select>
        )}
      </Field>

      <Field
        label="Catatan keputusan"
        hint="Catatan ini tersimpan sebagai pesan pada laporan dan diteruskan kepada pelapor lewat notifikasi."
        required
      >
        {(fieldProps) => (
          <Textarea
            {...fieldProps}
            rows={3}
            maxLength={2000}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Contoh: Foto sudah diperbarui pemilik sesuai kondisi asli."
          />
        )}
      </Field>

      <Button type="submit" isLoading={pending} loadingLabel="Menyimpan">
        Simpan keputusan
      </Button>
    </form>
  );
}
