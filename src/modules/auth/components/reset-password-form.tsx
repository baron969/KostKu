"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert } from "lucide-react";

import {
  resetPasswordSchema,
  type ResetPasswordInput,
} from "@/modules/auth/schemas/auth.schema";
import { resetPasswordAction } from "@/modules/auth/actions/auth.actions";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/feedback";

export function ResetPasswordForm({ token }: { token: string }) {
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token, password: "", confirmPassword: "" },
  });

  const onSubmit = (values: ResetPasswordInput) => {
    startTransition(async () => {
      // On success the action redirects to /login?reset=1.
      const result = await resetPasswordAction({ ...values, token });

      if (result && !result.ok) {
        if (result.fieldErrors) {
          for (const [field, messages] of Object.entries(result.fieldErrors)) {
            setError(field as keyof ResetPasswordInput, {
              message: messages[0],
            });
          }
        }
        setError("root", { message: result.message });
      }
    });
  };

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
        label="Password baru"
        hint="Minimal 8 karakter."
        error={errors.password?.message}
        required
      >
        {(fieldProps) => (
          <Input
            type="password"
            autoComplete="new-password"
            {...fieldProps}
            {...register("password")}
          />
        )}
      </Field>

      <Field
        label="Konfirmasi password baru"
        error={errors.confirmPassword?.message}
        required
      >
        {(fieldProps) => (
          <Input
            type="password"
            autoComplete="new-password"
            {...fieldProps}
            {...register("confirmPassword")}
          />
        )}
      </Field>

      <Button
        type="submit"
        className="w-full"
        isLoading={isPending}
        loadingLabel="Menyimpan"
      >
        Simpan password baru
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Tautan sudah tidak berlaku?{" "}
        <Link
          href="/forgot-password"
          className="font-medium text-terra-text underline underline-offset-4 hover:text-terra-text-hover"
        >
          Minta tautan baru
        </Link>
      </p>
    </form>
  );
}
