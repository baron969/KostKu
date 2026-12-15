"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Building2, Search } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { PublicRegisterRole } from "@/lib/permissions";
import { ROLE_OPTIONS } from "@/modules/auth/lib/role-options";
import { RegisterSteps } from "./register-form";

const ROLE_ICON: Record<PublicRegisterRole, LucideIcon> = {
  TENANT: Search,
  OWNER: Building2,
};

/**
 * Registration step 1: pick the account type. Nothing is submitted yet;
 * continuing carries the choice to the data form as a query parameter that
 * the server re-validates before rendering step 2.
 */
export function RoleSelectionForm() {
  const [selected, setSelected] = useState<PublicRegisterRole | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Mirror the choice synchronously: a fast click on "Lanjut" right after
  // picking a role can submit before the state update has re-rendered.
  const selectedRef = useRef<PublicRegisterRole | null>(null);

  const pick = (role: PublicRegisterRole) => {
    selectedRef.current = role;
    setSelected(role);
    setError(null);
  };

  return (
    <form
      className="space-y-4"
      aria-label="Pilih jenis akun"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const role = selectedRef.current;
        if (!role) {
          setError("Pilih jenis akun terlebih dahulu.");
          return;
        }
        // Full document navigation, like the Lanjut anchor below: soft
        // navigation to the data step can bounce back to /register when
        // the router cache still holds an earlier invalid-role redirect
        // for this path (observed in end-to-end testing).
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- intentional full navigation, see above
        window.location.assign(`/register/data?role=${role}`);
      }}
    >
      <RegisterSteps currentStep={1} />

      <fieldset>
        <legend className="mb-2 block text-sm font-medium">
          Daftar sebagai
        </legend>
        <div className="grid gap-2">
          {ROLE_OPTIONS.map((option) => {
            const isSelected = selected === option.value;
            const Icon = ROLE_ICON[option.value];

            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={isSelected}
                onClick={() => pick(option.value)}
                className={cn(
                  "flex min-h-16 cursor-pointer items-center gap-3 rounded-md border px-4 py-3 text-left transition-colors duration-150",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  isSelected
                    ? "border-primary bg-primary-soft text-primary-soft-foreground"
                    : "border-border-strong bg-surface text-foreground hover:bg-accent",
                )}
              >
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-muted text-primary [&_svg]:size-5"
                >
                  <Icon strokeWidth={1.5} />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium">
                    {option.label}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    {option.description}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {error ? (
        <p role="alert" className="text-sm text-danger-foreground">
          {error}
        </p>
      ) : null}

      {selected ? (
        <Button
          asChild
          className="w-full"
          trailingIcon={<ArrowRight strokeWidth={1.5} />}
        >
          {/* Plain anchor on purpose: full navigation to step 2 (see the
              submit handler note above). */}
          <a href={`/register/data?role=${selected}`}>Lanjut</a>
        </Button>
      ) : (
        <Button
          type="submit"
          className="w-full"
          trailingIcon={<ArrowRight strokeWidth={1.5} />}
        >
          Lanjut
        </Button>
      )}

      <p className="text-center text-sm text-muted-foreground">
        Sudah punya akun?{" "}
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
