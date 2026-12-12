"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Heart } from "lucide-react";

import { cn } from "@/lib/cn";
import { toggleFavoriteAction } from "@/modules/tenant/actions/favorite.actions";

/**
 * Save/remove a listing from the signed-in tenant's favourites. Rendered as
 * an overlay sibling of the card link, never inside it, so activating it
 * does not navigate to the detail page.
 */
export function FavoriteButton({
  propertyId,
  initialFavorite,
  variant = "overlay",
}: {
  propertyId: string;
  initialFavorite: boolean;
  variant?: "overlay" | "inline";
}) {
  const router = useRouter();
  const [favorite, setFavorite] = useState(initialFavorite);
  const [, startTransition] = useTransition();

  const toggle = () => {
    const next = !favorite;
    setFavorite(next);
    startTransition(async () => {
      const result = await toggleFavoriteAction(propertyId);
      if (!result.ok) {
        setFavorite(!next);
        return;
      }
      setFavorite(result.favorite);
      router.refresh();
    });
  };

  const label = favorite ? "Hapus dari favorit" : "Simpan ke favorit";

  if (variant === "inline") {
    return (
      <button
        type="button"
        onClick={toggle}
        aria-pressed={favorite}
        aria-label={label}
        className="mt-2 flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-border bg-surface px-4 text-sm font-medium text-foreground shadow-xs transition-colors duration-150 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Heart
          aria-hidden="true"
          className={cn(
            "size-[18px] shrink-0 transition-colors duration-150",
            favorite ? "fill-terra text-terra" : "text-foreground",
          )}
        />
        {favorite ? "Disimpan di favorit" : "Simpan ke favorit"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={favorite}
      aria-label={label}
      className="absolute top-3 right-3 z-10 flex size-11 cursor-pointer items-center justify-center rounded-full bg-surface/95 shadow-xs ring-1 ring-border backdrop-blur-sm transition-colors duration-150 hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Heart
        aria-hidden="true"
        className={cn(
          "size-5 transition-colors duration-150",
          favorite ? "fill-terra text-terra" : "text-foreground",
        )}
      />
    </button>
  );
}
