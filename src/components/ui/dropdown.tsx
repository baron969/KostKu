"use client";

import { Check, ChevronDown } from "lucide-react";
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/cn";

/**
 * Dropdown — a menu, not a form control.
 *
 * For choosing a value inside a form use `Select` (native, keyboard-correct).
 * This component is for actions and overflow menus: it implements the
 * WAI-ARIA menu button pattern (roving focus, Escape, outside click).
 */

const DropdownContext = createContext<{ close: () => void } | null>(null);

export function Dropdown({
  trigger,
  children,
  align = "start",
  className,
}: {
  /** Receives the props needed to make any element a menu trigger. */
  trigger: (props: {
    "aria-haspopup": "menu";
    "aria-expanded": boolean;
    "aria-controls": string;
    onClick: () => void;
    ref: React.Ref<HTMLButtonElement>;
  }) => ReactNode;
  children: ReactNode;
  align?: "start" | "end";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        !menuRef.current?.contains(target) &&
        !triggerRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }

      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;

      const items = Array.from(
        menuRef.current?.querySelectorAll<HTMLElement>(
          '[role="menuitem"]:not([aria-disabled="true"])',
        ) ?? [],
      );
      if (items.length === 0) return;

      event.preventDefault();
      const index = items.indexOf(document.activeElement as HTMLElement);
      const next =
        event.key === "ArrowDown"
          ? items[(index + 1) % items.length]
          : items[(index - 1 + items.length) % items.length];
      next?.focus();
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // Move focus into the menu once it opens.
  useEffect(() => {
    if (!open) return;
    const first = menuRef.current?.querySelector<HTMLElement>(
      '[role="menuitem"]:not([aria-disabled="true"])',
    );
    first?.focus();
  }, [open]);

  return (
    <div className="relative inline-block text-left">
      {trigger({
        "aria-haspopup": "menu",
        "aria-expanded": open,
        "aria-controls": menuId,
        onClick: () => setOpen((value) => !value),
        ref: triggerRef,
      })}

      {open ? (
        <DropdownContext.Provider value={{ close }}>
          <div
            ref={menuRef}
            id={menuId}
            role="menu"
            aria-orientation="vertical"
            className={cn(
              "absolute z-50 mt-1 min-w-44 rounded-lg border border-border bg-popover p-1 shadow-lg",
              align === "end" ? "right-0" : "left-0",
              className,
            )}
          >
            {children}
          </div>
        </DropdownContext.Provider>
      ) : null}
    </div>
  );
}

export function DropdownItem({
  onSelect,
  destructive = false,
  disabled = false,
  children,
  className,
}: {
  onSelect?: () => void;
  destructive?: boolean;
  disabled?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const context = useContext(DropdownContext);

  return (
    <button
      type="button"
      role="menuitem"
      aria-disabled={disabled || undefined}
      disabled={disabled}
      onClick={() => {
        onSelect?.();
        context?.close();
      }}
      className={cn(
        "flex w-full items-center gap-2 rounded-sm px-2.5 py-2 text-left text-sm transition-colors duration-150",
        "hover:bg-accent focus-visible:bg-accent focus-visible:outline-none",
        destructive
          ? "text-danger-foreground hover:bg-danger-soft"
          : "text-foreground",
        "disabled:pointer-events-none disabled:opacity-50",
        "[&_svg]:size-4 [&_svg]:shrink-0",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function DropdownSeparator() {
  return <div role="separator" className="my-1 h-px bg-border" />;
}

export function DropdownLabel({ children }: { children: ReactNode }) {
  return (
    <p className="px-2.5 py-1.5 text-xs font-medium text-muted-foreground">
      {children}
    </p>
  );
}

/** Convenience trigger for the common "more actions" overflow menu. */
export function DropdownTriggerButton({
  label,
  children,
  ...props
}: ComponentProps<"button"> & { label: string }) {
  return (
    <button
      type="button"
      className="inline-flex h-10 items-center gap-2 rounded-sm border border-border-strong bg-surface px-3 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-accent"
      {...props}
    >
      {children}
      <ChevronDown aria-hidden="true" className="size-4 text-muted-foreground" />
      <span className="sr-only">{label}</span>
    </button>
  );
}

/** Checkable menu row, for toggles inside a menu. */
export function DropdownCheckboxItem({
  checked,
  onSelect,
  children,
}: {
  checked: boolean;
  onSelect: () => void;
  children: ReactNode;
}) {
  const context = useContext(DropdownContext);

  return (
    <button
      type="button"
      role="menuitemcheckbox"
      aria-checked={checked}
      onClick={() => {
        onSelect();
        context?.close();
      }}
      className="flex w-full items-center gap-2 rounded-sm px-2.5 py-2 text-left text-sm text-foreground transition-colors duration-150 hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
    >
      <span className="flex size-4 shrink-0 items-center justify-center">
        {checked ? (
          <Check className="size-4 text-primary" aria-hidden="true" />
        ) : null}
      </span>
      {children}
    </button>
  );
}
