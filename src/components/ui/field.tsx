"use client";

import { useId } from "react";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

/**
 * Field — the accessibility contract for every form control.
 *
 * Wires up the four things that were missing across the existing forms:
 *   1. `<label for>` pointing at a generated id.
 *   2. `aria-describedby` pointing at the hint and/or error text.
 *   3. `aria-invalid` on the control when there is an error.
 *   4. `role="alert"` on the error so it is announced when it appears.
 *
 * Usage:
 *   <Field label="Email" error={errors.email?.message}>
 *     {(props) => <Input type="email" {...props} {...register("email")} />}
 *   </Field>
 *
 * The render-prop form is what lets the ids flow into the control without
 * cloning elements or requiring a controlled component.
 */
export type FieldControlProps = {
  id: string;
  "aria-describedby": string | undefined;
  "aria-invalid": true | undefined;
  "aria-required": true | undefined;
};

export function Field({
  label,
  hint,
  error,
  required,
  optionalLabel,
  className,
  labelClassName,
  children,
}: {
  label: ReactNode;
  /** Persistent helper text shown below the label. */
  hint?: ReactNode;
  /** Validation message. Presence switches the field into its error state. */
  error?: string | null;
  required?: boolean;
  /** Shown instead of `*` when a field is not required. */
  optionalLabel?: string;
  className?: string;
  labelClassName?: string;
  children: (props: FieldControlProps) => ReactNode;
}) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  const describedBy =
    [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ") ||
    undefined;

  return (
    <div className={cn("space-y-2", className)}>
      <label
        htmlFor={id}
        className={cn(
          "flex items-baseline gap-1.5 text-sm font-medium text-foreground",
          labelClassName,
        )}
      >
        <span>{label}</span>
        {required ? (
          <span className="text-danger-foreground" aria-hidden="true">
            *
          </span>
        ) : optionalLabel ? (
          <span className="text-xs font-normal text-muted-foreground">
            ({optionalLabel})
          </span>
        ) : null}
      </label>

      {hint ? (
        <p id={hintId} className="text-xs leading-relaxed text-muted-foreground">
          {hint}
        </p>
      ) : null}

      {children({
        id,
        "aria-describedby": describedBy,
        "aria-invalid": error ? true : undefined,
        "aria-required": required ? true : undefined,
      })}

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="text-sm text-danger-foreground"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
