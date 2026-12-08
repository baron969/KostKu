import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/cn";

/**
 * Input.
 *
 * `aria-invalid` drives the error styling so the visual state can never drift
 * from the accessible state — callers must set `aria-invalid` and
 * `aria-describedby` (use `Field` for the wiring).
 */

export const inputBase =
  "w-full min-w-0 rounded-md border border-input bg-surface px-3 text-sm text-foreground " +
  "transition-colors duration-150 " +
  "placeholder:text-muted-foreground/70 " +
  "disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-60 " +
  "read-only:bg-surface-muted " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background " +
  "aria-invalid:border-danger aria-invalid:focus-visible:ring-danger " +
  "file:mr-3 file:border-0 file:bg-transparent file:text-sm file:font-medium";

export const inputSizes = ["sm", "md"] as const;
export type InputSize = (typeof inputSizes)[number];

export const inputSizeClasses: Record<InputSize, string> = {
  sm: "h-9 text-sm",
  md: "h-10",
};
// `size` is omitted because the native input already declares it as a number.
export type InputProps = Omit<ComponentProps<"input">, "size"> & {
  size?: InputSize;
  /** Renders a leading icon inside the field. Marked decorative. */
  leadingIcon?: ReactNode;
};

export function Input({
  className,
  size = "md",
  leadingIcon,
  type = "text",
  ...props
}: InputProps) {
  const field = (
    <input
      type={type}
      data-slot="input"
      className={cn(
        inputBase,
        inputSizeClasses[size],
        Boolean(leadingIcon) && "pl-9",
        // Keep the native control usable for date/time pickers.
        type === "file" && "h-auto py-2",
        className,
      )}
      {...props}
    />
  );

  if (!leadingIcon) return field;

  return (
    <div className="relative">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 flex w-9 items-center justify-center text-muted-foreground [&_svg]:size-4"
      >
        {leadingIcon}
      </span>
      {field}
    </div>
  );
}

/** Textarea shares the Input contract so forms stay visually consistent. */
export function Textarea({
  className,
  rows = 4,
  ...props
}: ComponentProps<"textarea">) {
  return (
    <textarea
      rows={rows}
      data-slot="textarea"
      className={cn(
        inputBase,
        "min-h-20 resize-y py-2 leading-relaxed",
        "aria-invalid:border-danger aria-invalid:focus-visible:ring-danger",
        className,
      )}
      {...props}
    />
  );
}