"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert, CircleCheck } from "lucide-react";

import {
  resendVerificationSchema,
  type ResendVerificationInput,
} from "@/modules/auth/schemas/auth.schema";
import { resendVerificationAction } from "@/modules/auth/actions/auth.actions";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/feedback";

export function ResendVerificationForm({
  defaultEmail = "",
}: {
  defaultEmail?: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ResendVerificationInput>({
    resolver: zodResolver(resendVerificationSchema),
    defaultValues: { email: defaultEmail },
  });

  const onSubmit = (values: ResendVerificationInput) => {
    startTransition(async () => {
      const result = await resendVerificationAction(values);

      if (result && !result.ok) {
        if (result.fieldErrors) {
          for (const [field, messages] of Object.entries(result.fieldErrors)) {
            setError(field as keyof ResendVerificationInput, {
              message: messages[0],
            });
          }
        }
        setError("root", { message: result.message });
        return;
      }

      setSent(true);
    });
  };

  if (sent) {
    return (
      <Alert
        tone="success"
        icon={<CircleCheck />}
        title="Periksa email Anda"
      >
        Jika alamat email terdaftar dan belum diverifikasi, kami telah mengirim
        tautan verifikasi baru.
      </Alert>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {errors.root ? (
        <Alert
          tone="danger"
          icon={<CircleAlert />}
          title={errors.root.message}
        />
      ) : null}

      <Field
        label="Email"
        hint="Masukkan email akun yang ingin diverifikasi."
        error={errors.email?.message}
        required
      >
        {(fieldProps) => (
          <Input
            type="email"
            autoComplete="email"
            inputMode="email"
            {...fieldProps}
            {...register("email")}
          />
        )}
      </Field>

      <Button
        type="submit"
        className="w-full"
        isLoading={isPending}
        loadingLabel="Mengirim"
      >
        Kirim tautan verifikasi
      </Button>
    </form>
  );
}
