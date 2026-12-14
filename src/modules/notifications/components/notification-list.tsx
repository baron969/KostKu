"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import {
  deleteNotificationAction,
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/modules/notifications/actions";

export type NotificationListItem = {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAtIso: string;
  createdAtLabel: string;
};

export function NotificationList({ items }: { items: NotificationListItem[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const hasUnread = items.some((item) => !item.isRead);

  const run = (id: string | null, work: () => Promise<{ ok: boolean; message?: string }>) => {
    setError(null);
    setBusyId(id);
    startTransition(async () => {
      try {
        const result = await work();
        if (!result.ok) {
          setError(result.message ?? "Perubahan tidak berhasil disimpan.");
          return;
        }
        router.refresh();
      } catch {
        setError("Perubahan tidak berhasil disimpan. Coba lagi.");
      } finally {
        setBusyId(null);
      }
    });
  };

  return (
    <div className="space-y-4">
      {error ? (
        <p role="alert" className="text-sm text-danger-foreground">
          {error}
        </p>
      ) : null}

      {hasUnread ? (
        <div>
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            isLoading={pending && busyId === null}
            loadingLabel="Menandai semua dibaca"
            onClick={() => run(null, markAllNotificationsReadAction)}
          >
            Tandai semua dibaca
          </Button>
        </div>
      ) : null}

      <ol className="divide-y divide-border rounded-lg border border-border bg-surface">
        {items.map((item) => (
          <li key={item.id} className="px-5 py-4">
            <div className="flex flex-wrap items-start gap-x-4 gap-y-3">
              <div className="min-w-0 flex-1">
                <p
                  className={
                    item.isRead
                      ? "text-sm font-normal text-foreground"
                      : "text-sm font-semibold text-foreground"
                  }
                >
                  {item.title}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {item.message}
                </p>
                <p className="mt-1.5 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
                  <time dateTime={item.createdAtIso} className="tabular-nums">
                    {item.createdAtLabel}
                  </time>
                  {item.isRead ? null : (
                    <span className="font-medium text-terra-text">Belum dibaca</span>
                  )}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap gap-2">
                {item.isRead ? null : (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={pending}
                    isLoading={pending && busyId === item.id}
                    loadingLabel="Menandai dibaca"
                    onClick={() => run(item.id, () => markNotificationReadAction(item.id))}
                  >
                    Tandai dibaca
                  </Button>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  disabled={pending}
                  isLoading={pending && busyId === item.id}
                  loadingLabel="Menghapus notifikasi"
                  className="text-danger-foreground hover:text-danger-foreground"
                  onClick={() => run(item.id, () => deleteNotificationAction(item.id))}
                >
                  Hapus
                </Button>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
