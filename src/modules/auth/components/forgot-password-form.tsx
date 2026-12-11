"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert, CircleCheck } from "lucide-react";

import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
} from "@/modules/auth/schemas/auth.schema";
import { forgotPasswordAction } from "@/modules/auth/actions/auth.actions";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/feedback";

export function ForgotPasswordForm() {
  const [isPending, startTransition] = useTransition();
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = (values: ForgotPasswordInput) => {
    startTransition(async () => {
      const result = await forgotPasswordAction(values);

      if (result && !result.ok) {
        if (result.fieldErrors) {
          for (const [field, messages] of Object.entries(result.fieldErrors)) {
            setError(field as keyof ForgotPasswordInput, {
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
      <div className="space-y-4">
        <Alert
          tone="success"
          icon={<CircleCheck />}
          title="Periksa email Anda"
        >
          Jika alamat email terdaftar, kami telah mengirim tautan untuk mengatur
          ulang kata sandi. Tautan berlaku selama 1 jam.
        </Alert>

        <p className="text-center text-sm text-muted-foreground">
          <Link
            href="/login"
            className="font-medium text-terra-text underline underline-offset-4 hover:text-terra-text-hover"
          >
            Kembali ke halaman masuk
          </Link>
        </p>
      </div>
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
        hint="Masukkan email yang Anda gunakan untuk mendaftar."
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
        Kirim tautan reset
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Ingat password Anda?{" "}
        <Link
          href="/login"
          className="font-medium text-terra-text underline underline-offset-4 hover:text-terra-text-hover"
        >
          Masuk
        </Link>
      </p>
    </form>
  );
}
