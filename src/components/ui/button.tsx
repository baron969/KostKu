"use client";

import { Slot } from "./slot";
import { cn } from "@/lib/cn";
import type { ComponentProps, ReactNode } from "react";

/**
 * Button.
 *
 * Variants map to intent, sizes map to density. Every size keeps a >=44px
 * touch target on the `md`, `lg`, and `icon` steps; `sm` is 40px and is
 * therefore reserved for dense toolbars and desktop-only contexts.
 */

export const buttonVariants = [
  "primary",
  "secondary",
  "outline",
  "ghost",
  "danger",
  "link",
  "outline-inverse",
] as const;

export const buttonSizes = ["sm", "md", "lg", "icon"] as const;

export type ButtonVariant = (typeof buttonVariants)[number];
export type ButtonSize = (typeof buttonSizes)[number];

const base =
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md font-medium " +
  "whitespace-nowrap transition-[color,background-color,border-color,transform] duration-150 ease-soft " +
  "active:scale-[0.98] " +
  "disabled:pointer-events-none disabled:opacity-50 " +
  "aria-disabled:pointer-events-none aria-disabled:opacity-50 " +
  "[&_svg]:pointer-events-none [&_svg]:shrink-0";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-terra text-on-terra shadow-xs hover:bg-terra-hover active:bg-terra-hover",
  secondary:
    "border border-border bg-surface text-foreground shadow-xs hover:bg-accent active:bg-accent",
  outline:
    "border border-border-strong bg-transparent text-foreground hover:bg-accent active:bg-accent/80",
  ghost: "text-foreground hover:bg-accent hover:text-accent-foreground",
  danger:
    "bg-danger-solid text-white shadow-xs hover:bg-danger-solid-hover active:bg-danger-solid-hover",
  link: "text-terra-text underline underline-offset-4 hover:text-terra-text-hover",
  // Secondary action on the always-dark closing panel.
  "outline-inverse":
    "border border-rail-foreground/40 bg-transparent text-rail-foreground hover:bg-rail-raised hover:text-rail-foreground active:bg-rail-raised/80",
};

const sizes: Record<ButtonSize, string> = {
  // 40px — desktop-dense toolbars; never the only control on a phone.
  sm: "h-10 px-4 text-sm [&_svg]:size-4",
  // 44px — default form action, meets the touch target minimum.
  md: "h-11 px-4 text-sm [&_svg]:size-4",
  // 44px — hero and comfortable touch targets.
  lg: "h-11 px-5 text-[0.9375rem] [&_svg]:size-[18px]",
  // 44x44 icon-only. Requires an accessible label from the caller.
  icon: "size-11 [&_svg]:size-[18px]",
};

export type ButtonProps = ComponentProps<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Render as the child element (e.g. a `next/link`) while keeping styles. */
  asChild?: boolean;
  /** Leading icon slot. Rendered before children, hidden from a11y tree. */
  leadingIcon?: ReactNode;
  /** Trailing icon slot. */
  trailingIcon?: ReactNode;
  /** Shows a spinner and forces the disabled state. */
  isLoading?: boolean;
  /** Announced by screen readers while `isLoading`. */
  loadingLabel?: string;
};

export function Button({
  variant = "primary",
  size = "md",
  asChild = false,
  leadingIcon,
  trailingIcon,
  isLoading = false,
  loadingLabel = "Memuat",
  className,
  children,
  disabled,
  type,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";

  // `asChild` renders the caller's single element (e.g. a `next/link`), so the
  // icon slots are not supported there — `Slot` requires exactly one child.
  const content = asChild ? (
    children
  ) : isLoading ? (
    <>
      <Spinner />
      <span className="sr-only">{loadingLabel}</span>
      <span aria-hidden="true" className="opacity-0">
        {children}
      </span>
    </>
  ) : (
    <>
      {leadingIcon ? (
        <span aria-hidden="true" className="contents">
          {leadingIcon}
        </span>
      ) : null}
      {children}
      {trailingIcon ? (
        <span aria-hidden="true" className="contents">
          {trailingIcon}
        </span>
      ) : null}
    </>
  );

  return (
    <Comp
      // `type` only makes sense on a real <button>; Slot would forward it to
      // an anchor and React would warn.
      {...(asChild ? {} : { type: type ?? "button" })}
      className={cn(base, variants[variant], sizes[size], className)}
      disabled={asChild ? undefined : disabled || isLoading}
      aria-disabled={asChild && (disabled || isLoading) ? true : undefined}
      aria-busy={isLoading || undefined}
      {...props}
    >
      {content}
    </Comp>
  );
}

function Spinner() {
  return (
    <svg
      className="size-4 animate-spin"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeWidth="2.5"
        opacity="0.25"
      />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
