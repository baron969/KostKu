import Link from "next/link";
import { Bookmark, Eye, MessageCircle, Search } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { formatDateTime } from "@/modules/owner/lib/format";
import type { TenantActivityItem } from "@/modules/tenant/queries";

const KIND_ICON: Record<TenantActivityItem["kind"], LucideIcon> = {
  view: Eye,
  favorite: Bookmark,
  search: Search,
  contact: MessageCircle,
};

/** Unified activity timeline rows, shared by dashboard widget and full page. */
export function ActivityList({ items }: { items: TenantActivityItem[] }) {
  return (
    <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
      {items.map((item) => {
        const Icon = KIND_ICON[item.kind];
        return (
          <li key={item.id}>
            <Link
              href={item.href}
              className="flex items-center gap-3.5 px-5 py-4 transition-colors duration-150 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
            >
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-muted text-muted-foreground [&_svg]:size-[18px]"
              >
                <Icon strokeWidth={1.5} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-foreground">
                  {item.title}
                </span>
                <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                  {item.detail}
                </span>
              </span>
              <time
                dateTime={item.at.toISOString()}
                className="shrink-0 text-xs text-muted-foreground tabular-nums"
              >
                {formatDateTime(item.at)}
              </time>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
