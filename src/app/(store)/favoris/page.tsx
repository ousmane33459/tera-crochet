import type { Metadata } from "next";
import FavoritesView from "@/components/products/FavoritesView";

export const metadata: Metadata = {
  title: "Mes favoris — TERA CROCHET",
  robots: { index: false },
};

export default function FavorisPage() {
  return <FavoritesView />;
}