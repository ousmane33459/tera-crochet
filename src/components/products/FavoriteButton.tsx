"use client";

import { Heart } from "lucide-react";
import { toggleFavorite, useFavorites } from "@/lib/favorites";

export default function FavoriteButton({
  slug,
  name,
  size = 18,
  className = "",
}: {
  slug: string;
  name: string;
  size?: number;
  className?: string;
}) {
  const { has } = useFavorites();
  const active = has(slug);

  return (
    <button
      type="button"
      onClick={() => toggleFavorite(slug)}
      aria-pressed={active}
      aria-label={
        active ? `Retirer ${name} des favoris` : `Ajouter ${name} aux favoris`
      }
      className={className}
    >
      <Heart
        size={size}
        strokeWidth={1.5}
        className={active ? "fill-cocoa text-cocoa" : ""}
      />
    </button>
  );
}