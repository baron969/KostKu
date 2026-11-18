"use client";

import { useSyncExternalStore } from "react";

/**
 * Renders the current year on the client only.
 *
 * `cacheComponents` forbids synchronous IO (`new Date()`) during render — even
 * in Client Components, since they are prerendered on the server.
 *
 * `useSyncExternalStore` is the correct primitive here: the server snapshot
 * returns a stable placeholder, and React re-renders with the client snapshot
 * after hydration — no setState-in-effect, no cascading render.
 */
const subscribe = () => () => {};
const getSnapshot = () => new Date().getFullYear();
const getServerSnapshot = () => null;

export function CurrentYear() {
  const year = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return <span suppressHydrationWarning>{year ?? "—"}</span>;
}
