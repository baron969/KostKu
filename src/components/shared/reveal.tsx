"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";

import { cn } from "@/lib/cn";

/**
 * Reveal — a light entrance when an element first enters the viewport.
 *
 * Deliberately CSS-only for the animation itself: this component only flips
 * `data-visible`, and `.reveal` in globals.css owns the opacity/transform
 * transition. That keeps the effect off the main thread and lets the
 * `prefers-reduced-motion` override in CSS neutralise it without JS checks.
 *
 * The observer disconnects after the first intersection, so a revealed section
 * never re-animates when scrolling back up.
 */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  /** Stagger in milliseconds, applied through `--reveal-delay`. */
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    // Older browsers without IntersectionObserver simply show the content.
    // Deferred so the effect never sets state synchronously.
    if (typeof IntersectionObserver === "undefined") {
      const frame = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-visible={visible ? "true" : undefined}
      style={
        delay
          ? ({ "--reveal-delay": `${delay}ms` } as CSSProperties)
          : undefined
      }
      className={cn("reveal", className)}
    >
      {children}
    </div>
  );
}
