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
  variant?: "outline" | "raised" | "muted" | "paper";
  /** Adds hover affordance. Use only when the whole card is clickable. */
  interactive?: boolean;
};

const variants = {
  outline: "border border-border bg-surface",
  raised: "border border-border bg-surface shadow-sm",
  muted: "border border-transparent bg-surface-muted",
  /** Warm panel for editorial summaries and side notes. */
  paper: "border border-border bg-paper",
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
          "transition-all duration-200 ease-soft hover:-translate-y-0.5 hover:border-border-strong hover:shadow-sm focus-within:border-border-strong",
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
      className={cn(
        "text-base font-semibold tracking-tight text-foreground",
        className,
      )}
      {...props}
    />
  );
}

export function CardDescription({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="card-description"
      className={cn("text-sm leading-relaxed text-muted-foreground", className)}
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
 * A label, a figure, and an optional hint. No sparklines, no mini bars, no
 * decorative icon fill: the number is the content (design.md §6.7 and the
 * unslop stat-card rule). `value` uses tabular figures so digits never jitter
 * between loading and loaded states.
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
            className="shrink-0 text-muted-foreground [&_svg]:size-4"
          >
            {icon}
          </span>
        ) : null}
      </div>
      <p className="mt-2 text-3xl leading-none font-semibold tracking-tight tabular-nums text-primary">
        {value}
      </p>
      {hint ? (
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </>
  );

  if (href) {
    return (
      <a
        href={href}
        className={cn(
          "block rounded-lg border border-border bg-surface p-4 transition-all duration-200 ease-soft sm:p-5",
          "hover:-translate-y-0.5 hover:border-border-strong hover:bg-accent/30 hover:shadow-sm",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-page",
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
        "rounded-lg border border-border bg-surface p-4 sm:p-5",
        className,
      )}
    >
      {body}
    </div>
  );
}
