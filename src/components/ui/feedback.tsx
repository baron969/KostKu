import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

/**
 * Feedback surfaces.
 *
 * Three jobs, kept separate on purpose:
 *   - Alert      : a message about the current state (validation, warning).
 *   - EmptyState : nothing here yet, and what to do about it.
 *   - Skeleton   : content is loading, with a stable footprint.
 */

export const alertTones = ["info", "success", "warning", "danger"] as const;
export type AlertTone = (typeof alertTones)[number];

const alertStyles: Record<AlertTone, string> = {
  info: "border-info/30 bg-info-soft text-info-soft-foreground",
  success: "border-success/30 bg-success-soft text-success-soft-foreground",
  warning: "border-warning/35 bg-warning-soft text-warning-soft-foreground",
  danger: "border-danger/30 bg-danger-soft text-danger-soft-foreground",
};

export function Alert({
  tone = "info",
  title,
  children,
  icon,
  className,
  role,
}: {
  tone?: AlertTone;
  title?: ReactNode;
  children?: ReactNode;
  icon?: ReactNode;
  className?: string;
  role?: "alert" | "status";
}) {
  // Errors and warnings interrupt; informational messages do not.
  const resolvedRole = role ?? (tone === "danger" ? "alert" : "status");

  return (
    <div
      role={resolvedRole}
      className={cn(
        "flex gap-3 rounded-md border px-3.5 py-3 text-sm",
        alertStyles[tone],
        className,
      )}
    >
      {icon ? (
        <span aria-hidden="true" className="mt-0.5 shrink-0 [&_svg]:size-4">
          {icon}
        </span>
      ) : null}
      <div className="min-w-0 space-y-1">
        {title ? <p className="font-medium">{title}</p> : null}
        {children ? (
          <div className="text-sm leading-relaxed">{children}</div>
        ) : null}
      </div>
    </div>
  );
}

/**
 * EmptyState.
 *
 * An empty screen is an invitation to act, so `action` is a first-class slot.
 * `title` is rendered as a paragraph, not a heading, unless the caller opts
 * into `headingLevel` — an empty list should not inject a heading into the
 * document outline.
 */
export function EmptyState({
  title,
  description,
  action,
  icon,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-dashed border-border-strong/50 bg-surface/60 px-6 py-14 text-center",
        className,
      )}
    >
      {icon ? (
        <span
          aria-hidden="true"
          className="mb-4 flex size-11 items-center justify-center rounded-full bg-surface-muted text-muted-foreground [&_svg]:size-[18px]"
        >
          {icon}
        </span>
      ) : null}
      <p className="text-sm font-medium text-foreground">{title}</p>
      {description ? (
        <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

/**
 * Skeleton.
 *
 * Always `aria-hidden` — the loading announcement belongs on the wrapping
 * region via `role="status"`/`aria-busy`, not on each grey block. Callers
 * should size skeletons to the real content so nothing shifts on load.
 */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse rounded-sm bg-surface-muted",
        className,
      )}
    />
  );
}
