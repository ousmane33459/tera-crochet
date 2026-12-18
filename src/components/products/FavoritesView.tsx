"use client";

import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";
import { useCatalog } from "@/components/catalog/CatalogProvider";
import ProductCard from "@/components/products/ProductCard";
import { useFavorites } from "@/lib/favorites";

export default function FavoritesView() {
  const catalog = useCatalog();
  const { slugs, hydrated } = useFavorites();

  // Évite d'afficher « aucun favori » une fraction de seconde avant le chargement
  if (!hydrated) {
    return <div className="min-h-[60vh]" aria-hidden="true" />;
  }

  // Les pièces retirées de la boutique depuis sont simplement ignorées
  const products = slugs.flatMap((slug) => {
    const product = catalog.find((p) => p.slug === slug);
    return product ? [product] : [];
  });

  if (products.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-6 pb-24 pt-40 text-center">
        <Heart size={44} strokeWidth={1.2} className="mx-auto text-gold" />
        <h1 className="mt-6 font-serif text-4xl">Aucun favori pour le moment</h1>
        <p className="mt-3 text-sm text-muted">
          Touchez le cœur d&apos;une pièce pour la retrouver ici facilement.
        </p>
        <Link href="/boutique" className="primary-button mt-8">
          Découvrir la boutique <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 pb-24 pt-36 lg:px-10">
      <div className="section-heading !mb-10">
        <span className="eyebrow">VOTRE SÉLECTION</span>
        <h1 className="section-title">Mes favoris</h1>
        <p className="section-description">
          {products.length} pièce{products.length > 1 ? "s" : ""} enregistrée
          {products.length > 1 ? "s" : ""} sur cet appareil.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </div>
    </div>
  );
}