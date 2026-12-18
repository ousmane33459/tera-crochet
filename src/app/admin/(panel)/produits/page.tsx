import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/admin";
import { categoryLabels, type Category } from "@/data/products";
import { toggleProductActive } from "./actions";
import { formatPrice } from "@/utils/format";

export const metadata: Metadata = {
  title: "Produits — Administration",
};

type ProductListRow = {
  id: string;
  slug: string;
  name: string;
  category: Category;
  price: number;
  stock: number | null;
  is_active: boolean;
  is_featured: boolean;
  image: string;
};

const messages: Record<string, string> = {
  cree: "Produit créé.",
  maj: "Modification enregistrée.",
  supprime: "Produit supprimé.",
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; erreur?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const { ok, erreur } = await searchParams;

  const { data, error } = await supabase
    .from("products")
    .select("id, slug, name, category, price, stock, is_active, is_featured, image")
    .order("created_at", { ascending: false })
    .order("name");

  const products = (data ?? []) as ProductListRow[];

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl">Produits</h1>
          <p className="mt-2 text-sm text-muted">
            {products.length} produit{products.length > 1 ? "s" : ""}
          </p>
        </div>

        <Link
          href="/admin/produits/nouveau"
          className="inline-flex items-center gap-2 rounded-full bg-cocoa px-5 py-3 text-sm text-ivory transition hover:bg-cocoa-dark"
        >
          <Plus size={16} /> Nouveau produit
        </Link>
      </div>

      {ok && messages[ok] && (
        <p
          role="status"
          className="mt-6 rounded-xl border border-green-700/30 bg-green-50 px-4 py-3 text-sm text-green-800"
        >
          {messages[ok]}
        </p>
      )}
      {(erreur || error) && (
        <p
          role="alert"
          className="mt-6 rounded-xl border border-red-700/30 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          L&apos;opération a échoué. Réessayez.
        </p>
      )}

      <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-line bg-sand/20 text-xs uppercase tracking-wider text-muted">
            <tr>
              <th className="px-5 py-3 font-medium">Produit</th>
              <th className="px-5 py-3 font-medium">Catégorie</th>
              <th className="px-5 py-3 text-right font-medium">Prix</th>
              <th className="px-5 py-3 font-medium">Stock</th>
              <th className="px-5 py-3 font-medium">Statut</th>
              <th className="px-5 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="border-b border-line last:border-0">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-4">
                    <div
                      className="h-14 w-12 shrink-0 rounded-lg bg-sand bg-cover bg-center"
                      style={
                        product.image
                          ? { backgroundImage: `url('${product.image}')` }
                          : undefined
                      }
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <Link
                        href={`/admin/produits/${product.id}`}
                        className="font-medium text-cocoa underline-offset-4 hover:underline"
                      >
                        {product.name}
                      </Link>
                      {product.is_featured && (
                        <span className="ml-2 rounded-full bg-gold/15 px-2 py-0.5 text-[11px] text-gold">
                          En avant
                        </span>
                      )}
                      <p className="text-xs text-muted">/{product.slug}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4">{categoryLabels[product.category]}</td>
                <td className="whitespace-nowrap px-5 py-4 text-right font-medium">
                  {formatPrice(product.price)}
                </td>
                <td className="px-5 py-4">
                  {product.stock === null ? (
                    <span className="text-muted">Non suivi</span>
                  ) : product.stock === 0 ? (
                    <span className="text-red-700">Rupture</span>
                  ) : (
                    product.stock
                  )}
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`inline-block rounded-full px-3 py-1 text-xs ${
                      product.is_active
                        ? "bg-green-100 text-green-800"
                        : "bg-stone-200 text-stone-700"
                    }`}
                  >
                    {product.is_active ? "Visible" : "Masqué"}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center justify-end gap-4 whitespace-nowrap">
                    <Link
                      href={`/admin/produits/${product.id}`}
                      className="text-cocoa underline-offset-4 hover:underline"
                    >
                      Modifier
                    </Link>
                    <form action={toggleProductActive}>
                      <input type="hidden" name="id" value={product.id} />
                      <input
                        type="hidden"
                        name="active"
                        value={product.is_active ? "false" : "true"}
                      />
                      <button
                        type="submit"
                        className="text-muted underline-offset-4 hover:text-cocoa hover:underline"
                      >
                        {product.is_active ? "Masquer" : "Afficher"}
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}

            {products.length === 0 && !error && (
              <tr>
                <td colSpan={6} className="px-5 py-14 text-center text-muted">
                  Aucun produit pour le moment.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}