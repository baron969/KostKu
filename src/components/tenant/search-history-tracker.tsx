"use client";

import { useEffect } from "react";

import type { NormalizedSearchParams } from "@/lib/search-params";

/**
 * Records a signed-in tenant's catalogue search once per browser session.
 * Fire-and-forget like the property view tracker: analytics must never
 * delay or break the results page.
 */
export function SearchHistoryTracker({
  filters,
}: {
  filters: NormalizedSearchParams;
}) {
  const serialized = JSON.stringify(filters);

  useEffect(() => {
    const storageKey = `kostku:search:${serialized}`;

    try {
      if (sessionStorage.getItem(storageKey)) return;
      sessionStorage.setItem(storageKey, "1");
    } catch {
      // Private mode can refuse storage. Recording still proceeds.
    }

    void fetch("/api/tenant/search-history", {
      method: "POST",
      keepalive: true,
      headers: { "content-type": "application/json" },
      body: serialized,
    }).catch(() => {
      // A dropped analytics request is not a user-facing failure.
    });
  }, [serialized]);

  return null;
}
