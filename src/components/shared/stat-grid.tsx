import type { ReactNode } from "react";

import { StatCard, type CardProps } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/feedback";
import { cn } from "@/lib/cn";

/**
 * StatGrid — the dashboard metric layout.
 *
 * Progression is 1 → 2 → 3 columns. The audit found `sm:grid-cols-2
 * lg:grid-cols-3` with no `md` tier, which produced a 3-across jump at 1024px
 * on tablet widths. Using `sm` → `md` → `xl` keeps cards readable throughout.
 */
export function StatGrid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3",
        className,
      )}
    >
      {children}
    </div>
  );
}

/**
 * Skeleton with the same footprint as the real grid, so nothing shifts when
 * the data streams in.
 */
export function StatGridSkeleton({
  count = 5,
  className,
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-busy="true"
      className={cn("grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3", className)}
    >
      <span className="sr-only">Memuat ringkasan</span>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="rounded-lg border border-border bg-surface p-4"
        >
          <Skeleton className="h-4 w-24" />
          <Skeleton className="mt-2 h-7 w-12" />
        </div>
      ))}
    </div>
  );
}

export { StatCard };
export type { CardProps };
