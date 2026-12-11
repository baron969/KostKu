import Link from "next/link";
import { Check } from "lucide-react";
import type { ReactNode } from "react";

import { PublicShell } from "./public-shell";

/**
 * PublicPage — the reading layout shared by the information pages.
 *
 * Long-form pages keep a single column for the article and an optional aside
 * for a small call to action. The heading block stays identical across pages
 * so the site reads as one publication rather than six one-off screens.
 */
export function PublicPage({
  title,
  intro,
  meta,
  aside,
  children,
}: {
  title: string;
  intro: string;
  meta?: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <PublicShell width="page">
      <div className="mx-auto max-w-5xl">
        <header className="max-w-3xl border-b border-border pb-9">
          {meta ? (
            <p className="text-xs text-muted-foreground">{meta}</p>
          ) : null}
          <h1 className="type-section mt-2 text-primary sm:mt-3">{title}</h1>
          <p className="mt-3 text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">
            {intro}
          </p>
        </header>

        <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_17rem]">
          <div className="min-w-0 space-y-10">{children}</div>
          {aside ? <div className="lg:sticky lg:top-24">{aside}</div> : null}
        </div>
      </div>
    </PublicShell>
  );
}

export function PageSection({
  id,
  title,
  children,
}: {
  id?: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="scroll-mt-24">
      <h2
        id={id}
        className="text-lg font-semibold tracking-tight text-foreground"
      >
        {title}
      </h2>
      <div className="mt-3 space-y-3 text-sm leading-relaxed text-pretty text-muted-foreground sm:text-base">
        {children}
      </div>
    </section>
  );
}

export function StepList({
  steps,
}: {
  steps: { title: string; description: string }[];
}) {
  return (
    <ol className="divide-y divide-border border-y border-border">
      {steps.map((step, index) => (
        <li
          key={step.title}
          className="grid grid-cols-[2rem_1fr] gap-4 py-5 first:pt-4 last:pb-4"
        >
          <span
            aria-hidden="true"
            className="font-display text-xl leading-none tabular-nums text-terra-text"
          >
            {index + 1}
          </span>
          <div className="min-w-0">
            <h3 className="text-[0.9375rem] font-semibold text-foreground">
              {step.title}
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {step.description}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function CheckList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li key={item} className="flex gap-2.5 text-sm text-muted-foreground">
          <Check
            className="mt-0.5 size-4 shrink-0 text-success-foreground"
            aria-hidden="true"
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function AsideCard({
  title,
  children,
  action,
}: {
  title: string;
  children: ReactNode;
  action?: { href: string; label: string };
}) {
  return (
    <div className="rounded-lg border border-border bg-paper p-5">
      <p className="text-sm font-semibold text-foreground">{title}</p>
      <div className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {children}
      </div>
      {action ? (
        <Link
          href={action.href}
          className="mt-3.5 inline-flex text-sm font-medium text-terra-text underline underline-offset-4 transition-colors hover:text-terra-text-hover"
        >
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}
