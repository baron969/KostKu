"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert } from "lucide-react";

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

const ROLE_OPTIONS = [
  {
    value: "TENANT",
    label: "Pencari Kost",
    description: "Cari dan booking kost",
  },
  {
    value: "OWNER",
    label: "Pemilik Kost",
    description: "Kelola properti Anda",
  },
] as const;

export function RegisterForm() {
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    setError,
    control,
    setValue,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      role: "TENANT",
    },
  });

  const role = useWatch({ control, name: "role" });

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
      {errors.root ? (
        <Alert
          tone="danger"
          icon={<CircleAlert />}
          title={errors.root.message}
        />
      ) : null}

      {/* Account type stays a segmented control: two options, one visible
          choice, no menu to open. */}
      <fieldset>
        <legend className="mb-2 block text-sm font-medium">Daftar sebagai</legend>
        <div className="grid grid-cols-2 gap-2">
          {ROLE_OPTIONS.map((option) => {
            const selected = role === option.value;

            return (
              <button
                key={option.value}
                type="button"
                onClick={() =>
                  setValue("role", option.value, { shouldValidate: true })
                }
                aria-pressed={selected}
                className={cn(
                  "flex min-h-14 flex-col justify-center rounded-md border px-3 py-2 text-left transition-colors duration-150",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  selected
                    ? "border-primary bg-primary-soft text-primary-soft-foreground"
                    : "border-border-strong bg-surface text-foreground hover:bg-accent",
                )}
              >
                <span className="text-sm font-medium">{option.label}</span>
                <span className="mt-0.5 text-xs text-muted-foreground">
                  {option.description}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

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
