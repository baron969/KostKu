"use client";

import { Children, cloneElement, isValidElement } from "react";
import type { ComponentProps, ReactElement, ReactNode, Ref } from "react";

import { cn } from "@/lib/cn";

type AnyProps = Record<string, unknown> & {
  className?: string;
  children?: ReactNode;
};

/**
 * Minimal `Slot` — merges the slot's props into its single child element.
 *
 * This is the ~30 lines of Radix's `@radix-ui/react-slot` that we actually
 * use, written locally so `Button asChild` can render a `next/link` without
 * adding a dependency. Event handlers and refs are composed, not overwritten.
 */
export function Slot({
  children,
  ref,
  ...slotProps
}: AnyProps & { ref?: Ref<unknown> }) {
  // `Children.only` rejects an array even when it holds a single element, which
  // happens when a server component passes `children` down. Normalise first,
  // then insist on exactly one element: cloning into the wrong child silently
  // drops the others.
  const child = Children.toArray(children);

  if (child.length !== 1 || !isValidElement(child[0])) {
    return null;
  }

  const element = child[0] as ReactElement<AnyProps>;
  const childProps = element.props;

  const merged: AnyProps = { ...slotProps, ...childProps };

  // Compose handlers so the child's own handler is not lost.
  for (const key of Object.keys(slotProps)) {
    const slotValue = slotProps[key];
    const childValue = childProps[key];

    if (
      typeof slotValue === "function" &&
      typeof childValue === "function" &&
      key.startsWith("on")
    ) {
      merged[key] = (...args: unknown[]) => {
        (childValue as (...a: unknown[]) => void)(...args);
        (slotValue as (...a: unknown[]) => void)(...args);
      };
    }
  }

  merged.className = cn(slotProps.className, childProps.className);

  if (ref) {
    merged.ref = ref;
  }

  return cloneElement(element, merged);
}

export type SlotProps = ComponentProps<typeof Slot>;
