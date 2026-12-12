"use client";

import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";

/**
 * WhatsApp contact button. For signed-in tenants the tap is also recorded
 * as an owner contact event; the external link itself is never blocked by
 * the recording request.
 */
export function ContactOwnerButton({
  href,
  propertyId,
  children,
}: {
  href: string;
  propertyId?: string | null;
  children: ReactNode;
}) {
  return (
    <Button asChild className="mt-3 w-full">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => {
          if (!propertyId) return;
          void fetch("/api/tenant/contacts", {
            method: "POST",
            keepalive: true,
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ propertyId }),
          }).catch(() => {
            // Recording must never block contacting the owner.
          });
        }}
      >
        {children}
      </a>
    </Button>
  );
}
