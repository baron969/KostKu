"use client";

import { useEffect } from "react";

/**
 * Records a listing visit once per browser session.
 *
 * The request is fire-and-forget: analytics must never delay or break the
 * detail page. `sessionStorage` keeps a refresh from counting as a new visit;
 * the owner dashboard reads the rows written by the route handler.
 */
export function PropertyViewTracker({ slug }: { slug: string }) {
  useEffect(() => {
    const storageKey = `kostku:viewed:${slug}`;

    try {
      if (sessionStorage.getItem(storageKey)) return;
      sessionStorage.setItem(storageKey, "1");
    } catch {
      // Private mode can refuse storage. Tracking still proceeds.
    }

    void fetch(`/api/properties/${encodeURIComponent(slug)}/view`, {
      method: "POST",
      keepalive: true,
      headers: { "content-type": "application/json" },
      body: "{}",
    }).catch(() => {
      // A dropped analytics request is not a user-facing failure.
    });
  }, [slug]);

  return null;
}
