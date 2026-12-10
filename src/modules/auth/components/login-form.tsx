"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert } from "lucide-react";

import { loginSchema, type LoginInput } from "@/modules/auth/schemas/auth.schema";
import { loginAction } from "@/modules/auth/actions/auth.actions";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/feedback";

export function LoginForm({ redirectTo }: { redirectTo?: string }) {
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (values: LoginInput) => {
    startTransition(async () => {
      // On success the action redirects, and Next resolves its promise with
      // `undefined` — only failures carry a result object.
      const result = await loginAction(values, redirectTo);

      if (result && !result.ok) {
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

      <Field label="Email" error={errors.email?.message} required>
        {(fieldProps) => (
          <Input
            type="email"
            autoComplete="email"
            {...fieldProps}
            {...register("email")}
          />
        )}
      </Field>

      <Field label="Password" error={errors.password?.message} required>
        {(fieldProps) => (
          <Input
            type="password"
            autoComplete="current-password"
            {...fieldProps}
            {...register("password")}
          />
        )}
      </Field>

      <div className="-mt-2 text-right">
        <Link
          href="/forgot-password"
          className="text-sm font-medium text-terra-text underline underline-offset-4 hover:text-terra-text-hover"
        >
          Lupa password?
        </Link>
      </div>

      <Button type="submit" className="w-full" isLoading={isPending} loadingLabel="Memproses">
        Masuk
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Belum punya akun?{" "}
        <Link
          href="/register"
          className="font-medium text-terra-text underline underline-offset-4 hover:text-terra-text-hover"
        >
          Daftar
        </Link>
      </p>

      <p className="text-center text-sm text-muted-foreground">
        Belum menerima email verifikasi?{" "}
        <Link
          href="/verify-email"
          className="font-medium text-terra-text underline underline-offset-4 hover:text-terra-text-hover"
        >
          Kirim ulang
        </Link>
      </p>
    </form>
  );
}
