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
      <div className="mx-auto max-w-4xl">
        <header className="max-w-3xl border-b border-border pb-8">
          <h1 className="text-3xl font-bold tracking-tight text-balance text-foreground sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">
            {intro}
          </p>
          {meta ? (
            <p className="mt-4 text-xs text-muted-foreground">{meta}</p>
          ) : null}
        </header>

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_16rem]">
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
        className="text-xl font-semibold tracking-tight text-foreground"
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
    <ol className="space-y-5">
      {steps.map((step, index) => (
        <li key={step.title} className="flex gap-4">
          <span
            aria-hidden="true"
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-semibold tabular-nums text-primary-soft-foreground"
          >
            {index + 1}
          </span>
          <div className="min-w-0">
            <h3 className="font-semibold text-foreground">{step.title}</h3>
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
    <ul className="space-y-2">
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
    <div className="rounded-lg border border-border bg-surface p-5">
      <p className="text-sm font-semibold text-foreground">{title}</p>
      <div className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {children}
      </div>
      {action ? (
        <Link
          href={action.href}
          className="mt-3 inline-flex text-sm font-medium text-primary underline underline-offset-4"
        >
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}
