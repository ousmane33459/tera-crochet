import type { Metadata } from "next";
import ShopCatalog from "@/components/products/ShopCatalog";
import { categoryLabels, type Category } from "@/data/products";
import { getProducts } from "@/lib/products";

export const metadata: Metadata = {
  title: "Boutique — TERA CROCHET",
  description:
    "Robes, ensembles, pulls et accessoires en crochet, faits main au Sénégal.",
};

export default async function BoutiquePage({
  searchParams,
}: {
  searchParams: Promise<{ categorie?: string }>;
}) {
  const { categorie } = await searchParams;
  const products = await getProducts();

  const initial =
    categorie && categorie in categoryLabels
      ? (categorie as Category)
      : "tous";

  return (
    <ShopCatalog key={initial} products={products} initialCategory={initial} />
  );
}