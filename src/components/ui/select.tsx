import { ChevronDown } from "lucide-react";
import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";
import { inputBase, inputSizeClasses, type InputSize } from "./input";

/**
 * Select — a styled native `<select>`.
 *
 * Deliberately not a custom listbox: the native control already gives
 * keyboard support, type-ahead, mobile wheel pickers, and correct
 * screen-reader semantics. A custom dropdown here would trade all of that
 * for styling we do not need yet.
 */
export type SelectProps = Omit<ComponentProps<"select">, "size"> & {
  size?: InputSize;
  /** Placeholder rendered as a disabled first option. */
  placeholder?: string;
};

export function Select({
  className,
  size = "md",
  placeholder,
  children,
  ...props
}: SelectProps) {
  return (
    <div className="relative">
      <select
        data-slot="select"
        className={cn(
          inputBase,
          inputSizeClasses[size],
          "cursor-pointer appearance-none pr-9",
          // Native select ignores `placeholder` styling, so the empty-state
          // colour is driven by the `data-placeholder` attribute instead.
          "aria-invalid:border-danger",
          className,
        )}
        {...props}
      >
        {placeholder ? (
          <option value="" disabled>
            {placeholder}
          </option>
        ) : null}
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-3 my-auto size-4 text-muted-foreground"
      />
    </div>
  );
}
