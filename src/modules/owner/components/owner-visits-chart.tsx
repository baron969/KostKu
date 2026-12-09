import { Eye } from "lucide-react";

import { cn } from "@/lib/cn";
import type { DailyViews } from "@/modules/owner/queries";

/**
 * Visitor chart.
 *
 * A fourteen-day column chart drawn with plain elements: one meaningful series,
 * neutral bars, and the single highest day carrying the terracotta accent. No
 * gridline soup, no second series, no decoration. The 30-day figure and its
 * comparison live above it so the chart never has to carry two messages.
 */
export function OwnerVisitsChart({
  dailyViews,
  peakDayKey,
  total30,
  previous30,
}: {
  dailyViews: DailyViews[];
  peakDayKey: string | null;
  total30: number;
  previous30: number;
}) {
  const max = Math.max(1, ...dailyViews.map((day) => day.count));
  const total14 = dailyViews.reduce((sum, day) => sum + day.count, 0);
  const change =
    previous30 === 0
      ? null
      : Math.round(((total30 - previous30) / previous30) * 100);

  return (
    <figure className="flex h-full flex-col">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <figcaption className="text-sm font-medium text-foreground">
            Kunjungan properti
          </figcaption>
          <p className="mt-1 text-xs text-muted-foreground">
            14 hari terakhir · {total14.toLocaleString("id-ID")} kunjungan
          </p>
        </div>

        <div className="text-right">
          <p className="font-mono text-[1.75rem] leading-none font-medium tabular-nums text-foreground">
            {total30.toLocaleString("id-ID")}
          </p>
          <p className="mt-1.5 text-xs text-muted-foreground">
            30 hari terakhir
          </p>
          <p
            className={cn(
              "mt-1 font-mono text-xs tabular-nums",
              change === null
                ? "text-muted-foreground"
                : change >= 0
                  ? "text-success-foreground"
                  : "text-danger-foreground",
            )}
          >
            {change === null
              ? "Belum ada pembanding"
              : `${change >= 0 ? "+" : ""}${change}% vs 30 hari sebelumnya`}
          </p>
        </div>
      </div>

      <div className="mt-6 flex min-h-0 flex-1 flex-col">
        <div className="relative flex h-44 items-end gap-1.5 border-b border-border pb-px sm:h-52">
          {dailyViews.map((day) => {
            const height = (day.count / max) * 100;
            const isPeak = peakDayKey === day.key && day.count > 0;

            return (
              <div
                key={day.key}
                className="group relative flex h-full flex-1 items-end"
              >
                <div
                  className={cn(
                    "w-full rounded-t-[3px] transition-colors duration-200",
                    isPeak
                      ? "bg-terra"
                      : day.count === 0
                        ? "bg-border/60"
                        : "bg-primary/20 group-hover:bg-primary/30",
                  )}
                  style={{
                    height: day.count === 0 ? "2px" : `${Math.max(height, 4)}%`,
                  }}
                  title={`${day.label} — ${day.count} kunjungan`}
                />
                <span className="sr-only">
                  {day.label}: {day.count} kunjungan
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-2 flex gap-1.5" aria-hidden="true">
          {dailyViews.map((day) => (
            <span
              key={day.key}
              className="flex-1 text-center font-mono text-[0.625rem] text-muted-foreground tabular-nums"
            >
              {day.showLabel ? day.label : ""}
            </span>
          ))}
        </div>
      </div>

      {total30 === 0 ? (
        <div className="mt-4 flex items-start gap-2.5 rounded-md bg-surface-muted px-3 py-2.5">
          <Eye
            className="mt-0.5 size-4 shrink-0 text-muted-foreground"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <p className="text-xs leading-relaxed text-muted-foreground">
            Belum ada kunjungan tercatat. Bagikan tautan properti Anda agar
            calon penghuni mulai menemukannya.
          </p>
        </div>
      ) : null}
    </figure>
  );
}
