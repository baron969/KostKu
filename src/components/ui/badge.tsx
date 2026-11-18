import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

/**
 * Badge.
 *
 * Booking, payment and invoice states are the primary status vocabulary of
 * KostKU, so tone is explicit rather than free-form. Colour is never the only
 * signal — pass `withDot` for statuses where colour carries meaning, so the
 * shape of the badge still differs for users who cannot distinguish hues.
 */

export const badgeTones = [
  "neutral",
  "primary",
  "success",
  "warning",
  "danger",
  "info",
] as const;

export type BadgeTone = (typeof badgeTones)[number];

const tones: Record<BadgeTone, string> = {
  neutral: "bg-surface-muted text-muted-foreground ring-border",
  primary: "bg-primary-soft text-primary-soft-foreground ring-primary/20",
  success:
    "bg-success-soft text-success-soft-foreground ring-success/25",
  warning:
    "bg-warning-soft text-warning-soft-foreground ring-warning/30",
  danger: "bg-danger-soft text-danger-soft-foreground ring-danger/25",
  info: "bg-info-soft text-info-soft-foreground ring-info/25",
};

const dots: Record<BadgeTone, string> = {
  neutral: "bg-muted-foreground",
  primary: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  info: "bg-info",
};

export type BadgeProps = ComponentProps<"span"> & {
  tone?: BadgeTone;
  /** Adds a leading status dot — a non-colour cue for the same meaning. */
  withDot?: boolean;
};

export function Badge({
  className,
  tone = "neutral",
  withDot = false,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      data-slot="badge"
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5",
        "text-xs font-medium whitespace-nowrap",
        "ring-1 ring-inset",
        tones[tone],
        className,
      )}
      {...props}
    >
      {withDot ? (
        <span
          aria-hidden="true"
          className={cn("size-1.5 shrink-0 rounded-full", dots[tone])}
        />
      ) : null}
      {children}
    </span>
  );
}
