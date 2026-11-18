import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/cn";

/**
 * Card — a bounded surface for one coherent piece of content.
 *
 * Intentionally a thin wrapper. Cards are the most over-used container in
 * dashboards, so the variants are restrained: `outline` is the default
 * (hairline border, no shadow) and `raised` adds the single elevation step
 * reserved for interactive or floating content.
 */

export type CardProps = ComponentProps<"div"> & {
  variant?: "outline" | "raised" | "muted";
  /** Adds hover affordance. Use only when the whole card is clickable. */
  interactive?: boolean;
};

const variants = {
  outline: "border border-border bg-surface",
  raised: "border border-border bg-surface shadow-sm",
  muted: "border border-transparent bg-surface-muted",
} as const;

export function Card({
  className,
  variant = "outline",
  interactive = false,
  ...props
}: CardProps) {
  return (
    <div
      data-slot="card"
      className={cn(
        "rounded-lg",
        variants[variant],
        interactive &&
          "transition-colors duration-150 hover:border-border-strong focus-within:border-border-strong",
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn("flex flex-col gap-1 px-4 pt-4 pb-3 sm:px-5", className)}
      {...props}
    />
  );
}

export function CardTitle({ className, ...props }: ComponentProps<"h3">) {
  return (
    <h3
      data-slot="card-title"
      className={cn("text-base font-semibold text-foreground", className)}
      {...props}
    />
  );
}

export function CardDescription({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="card-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

export function CardContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-4 pb-4 sm:px-5 sm:pb-5", className)}
      {...props}
    />
  );
}

export function CardFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "flex flex-wrap items-center gap-2 border-t border-border px-4 py-3 sm:px-5",
        className,
      )}
      {...props}
    />
  );
}

/**
 * StatCard — the dashboard metric tile.
 *
 * Replaces the three hand-rolled copies in the owner/tenant/admin dashboards.
 * `value` is rendered with tabular figures so digits never jitter between
 * loading and loaded states.
 */
export function StatCard({
  label,
  value,
  hint,
  icon,
  href,
  className,
}: {
  label: ReactNode;
  value: ReactNode;
  hint?: ReactNode;
  icon?: ReactNode;
  href?: string;
  className?: string;
}) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-muted-foreground">{label}</p>
        {icon ? (
          <span
            aria-hidden="true"
            className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary-soft text-primary-soft-foreground [&_svg]:size-4"
          >
            {icon}
          </span>
        ) : null}
      </div>
      <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums text-foreground">
        {value}
      </p>
      {hint ? (
        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </>
  );

  if (href) {
    return (
      <a
        href={href}
        className={cn(
          "block rounded-lg border border-border bg-surface p-4 transition-colors duration-150",
          "hover:border-border-strong hover:bg-accent/40",
          className,
        )}
      >
        {body}
      </a>
    );
  }

  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-surface p-4",
        className,
      )}
    >
      {body}
    </div>
  );
}
