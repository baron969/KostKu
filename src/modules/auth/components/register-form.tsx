"use client";

import { Fragment, useTransition } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, CircleAlert } from "lucide-react";

import {
  registerSchema,
  type RegisterInput,
} from "@/modules/auth/schemas/auth.schema";
import { registerAction } from "@/modules/auth/actions/auth.actions";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/feedback";
import { cn } from "@/lib/cn";
import type { PublicRegisterRole } from "@/lib/permissions";

/**
 * Registration progress indicator. Completed steps link back to the role
 * choice (step 1); the current step is exposed with `aria-current="step"`.
 */
export function RegisterSteps({ currentStep }: { currentStep: 1 | 2 }) {
  const steps = [
    { step: 1, label: "Pilih jenis akun", href: "/register" },
    { step: 2, label: "Isi data Anda", href: "/register/data" },
  ] as const;

  return (
    <ol aria-label="Langkah pendaftaran" className="flex items-center gap-2">
      {steps.map((stepInfo, index) => {
        const state =
          stepInfo.step < currentStep
            ? "done"
            : stepInfo.step === currentStep
              ? "current"
              : "todo";
        const circle = (
          <span
            aria-hidden="true"
            className={cn(
              "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
              state === "todo"
                ? "border border-border bg-surface text-muted-foreground"
                : "bg-primary text-primary-foreground",
            )}
          >
            {state === "done" ? (
              <Check className="size-4" strokeWidth={2} />
            ) : (
              stepInfo.step
            )}
          </span>
        );
        const label = (
          <span
            className={cn(
              "text-sm whitespace-nowrap",
              state === "current"
                ? "font-medium text-foreground"
                : "text-muted-foreground",
            )}
          >
            {stepInfo.label}
          </span>
        );

        return (
          <Fragment key={stepInfo.step}>
            {index > 0 ? (
              <span
                aria-hidden="true"
                className={cn(
                  "h-px flex-1",
                  stepInfo.step <= currentStep ? "bg-primary" : "bg-border",
                )}
              />
            ) : null}
            {state === "done" ? (
              <Link
                href={stepInfo.href}
                className="flex min-h-11 items-center gap-2 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                {circle}
                {label}
              </Link>
            ) : (
              <span
                aria-current={state === "current" ? "step" : undefined}
                className="flex min-h-11 items-center gap-2"
              >
                {circle}
                {label}
              </span>
            )}
          </Fragment>
        );
      })}
    </ol>
  );
}

/**
 * Registration step 2. The role is locked to the step-1 choice (validated
 * by the data page before rendering) and submitted as a form default; the
 * server action remains the authority that assigns it.
 */
export function RegisterForm({ role }: { role: PublicRegisterRole }) {
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      role,
    },
  });

  const onSubmit = (values: RegisterInput) => {
    startTransition(async () => {
      // On success the action redirects, and Next resolves its promise with
      // `undefined` — only failures carry a result object.
      const result = await registerAction(values);

      if (result && !result.ok) {
        if (result.fieldErrors) {
          for (const [field, messages] of Object.entries(result.fieldErrors)) {
            setError(field as keyof RegisterInput, {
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
      <RegisterSteps currentStep={2} />

      {errors.root ? (
        <Alert
          tone="danger"
          icon={<CircleAlert />}
          title={errors.root.message}
        />
      ) : null}

      <Field label="Nama Lengkap" error={errors.name?.message} required>
        {(fieldProps) => (
          <Input autoComplete="name" {...fieldProps} {...register("name")} />
        )}
      </Field>

      <Field label="Email" error={errors.email?.message} required>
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

      <Field
        label="Nomor Telepon"
        hint="Contoh: 08xxxxxxxxxx"
        error={errors.phone?.message}
        required
      >
        {(fieldProps) => (
          <Input
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            {...fieldProps}
            {...register("phone")}
          />
        )}
      </Field>

      <Field label="Password" error={errors.password?.message} required>
        {(fieldProps) => (
          <Input
            type="password"
            autoComplete="new-password"
            {...fieldProps}
            {...register("password")}
          />
        )}
      </Field>

      <Field label="Konfirmasi Password" error={errors.confirmPassword?.message} required>
        {(fieldProps) => (
          <Input
            type="password"
            autoComplete="new-password"
            {...fieldProps}
            {...register("confirmPassword")}
          />
        )}
      </Field>

      <Button type="submit" className="w-full" isLoading={isPending} loadingLabel="Mendaftar">
        Daftar
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Sudah punya akun?{" "}
        <Link
          href="/login"
          className="font-medium text-terra-text underline underline-offset-4 hover:text-terra-text-hover"
        >
          Masuk
        </Link>
      </p>

      <p className="text-center text-xs text-muted-foreground">
        Kami akan mengirim tautan verifikasi ke email Anda setelah mendaftar.
      </p>
    </form>
  );
}
