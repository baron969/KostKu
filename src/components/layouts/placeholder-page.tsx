import { FileQuestion } from "lucide-react";
import type { ReactNode } from "react";

import { EmptyState } from "@/components/ui/feedback";
import { PageHeader, PageStack } from "@/components/layouts/dashboard-shell";

/**
 * PlaceholderPage — the standard stub for routes that are scaffolded but not
 * yet implemented.
 *
 * Replaces 19 hand-copied 5-line stubs. It renders the same title and
 * description they had, inside the shared PageHeader + EmptyState system, so
 * the unfinished state is honest and consistent instead of a bare paragraph.
 */
export function PlaceholderPage({
  title,
  description,
  note = "Fitur ini akan tersedia pada tahap pengembangan berikutnya.",
}: {
  title: string;
  description?: ReactNode;
  note?: string;
}) {
  return (
    <PageStack>
      <PageHeader title={title} description={description} />
      <EmptyState
        icon={<FileQuestion />}
        title="Belum tersedia"
        description={note}
      />
    </PageStack>
  );
}
