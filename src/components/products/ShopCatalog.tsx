"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import ProductCard from "./ProductCard";
import { categoryLabels, type Category, type Product } from "@/data/products";

type Filter = "tous" | Category;
type Sort = "nouveautes" | "prix-asc" | "prix-desc";

const filters: { value: Filter; label: string }[] = [
  { value: "tous", label: "Tout" },
  ...(Object.keys(categoryLabels) as Category[]).map((c) => ({
    value: c as Filter,
    label: categoryLabels[c],
  })),
];

const normalize = (text: string) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export default function ShopCatalog({
  products,
  initialCategory,
}: {
  products: Product[];
  initialCategory: Filter;
}) {
  const [category, setCategory] = useState<Filter>(initialCategory);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("nouveautes");

  const visible = useMemo(() => {
    const q = normalize(query.trim());
    const list = products.filter(
      (p) =>
        (category === "tous" || p.category === category) &&
        (q === "" || normalize(`${p.name} ${p.collection}`).includes(q)),
    );
    if (sort === "prix-asc") return [...list].sort((a, b) => a.price - b.price);
    if (sort === "prix-desc") return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [products, category, query, sort]);

  return (
    <div className="mx-auto max-w-7xl px-6 pb-24 pt-36 lg:px-10">
      <div className="section-heading !mb-10">
        <span className="eyebrow">TERA CROCHET</span>
        <h1 className="section-title">Notre boutique</h1>
        <p className="section-description">
          Chaque pièce est façonnée à la main, avec patience et passion.
        </p>
      </div>

      <div className="mb-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setCategory(f.value)}
              className={`rounded-full px-5 py-2 text-sm transition ${
                category === f.value
                  ? "bg-cocoa text-ivory"
                  : "border border-line hover:bg-sand/50"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative">
            <Search
              size={16}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher une pièce"
              className="w-full rounded-full border border-line bg-ivory py-3 pl-11 pr-5 text-sm outline-none focus:border-cocoa sm:w-64"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            aria-label="Trier les produits"
            className="rounded-full border border-line bg-ivory px-5 py-3 text-sm outline-none focus:border-cocoa"
          >
            <option value="nouveautes">Nouveautés</option>
            <option value="prix-asc">Prix croissant</option>
            <option value="prix-desc">Prix décroissant</option>
          </select>
        </div>
      </div>

      <p className="mb-6 text-sm text-muted">
        {visible.length} pièce{visible.length > 1 ? "s" : ""}
      </p>

      {visible.length > 0 ? (
        <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-line py-20 text-center">
          <p className="font-serif text-2xl">Aucune pièce trouvée</p>
          <p className="mt-2 text-sm text-muted">
            Essayez une autre recherche ou une autre catégorie.
          </p>
        </div>
      )}
    </div>
  );
}