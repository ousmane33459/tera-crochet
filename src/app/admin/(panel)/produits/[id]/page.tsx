import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import DeleteProductButton from "@/components/admin/DeleteProductButton";
import ProductForm from "@/components/admin/ProductForm";
import { requireAdmin } from "@/lib/admin";
import { isUuid } from "@/lib/orders";
import type { Category } from "@/data/products";
import type { ProductFormValues } from "@/lib/validations/product";

export const metadata: Metadata = {
  title: "Modifier le produit — Administration",
};

type ProductRow = {
  id: string;
  slug: string;
  name: string;
  category: Category;
  collection: string;
  description: string;
  price: number;
  old_price: number | null;
  image: string;
  gallery: string[] | null;
  sizes: string[];
  colors: string[];
  stock: number | null;
  is_active: boolean;
  is_featured: boolean;
};

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { supabase } = await requireAdmin();
  const { id } = await params;

  if (!isUuid(id)) notFound();

  const { data } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!data) notFound();

  const row = data as ProductRow;
  const gallery = row.gallery ?? [];

  const values: ProductFormValues = {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    collection: row.collection,
    description: row.description,
    price: row.price,
    oldPrice: row.old_price,
    sizes: row.sizes,
    colors: row.colors,
    stock: row.stock,
    isActive: row.is_active,
    isFeatured: row.is_featured,
    images: gallery.length > 0 ? gallery : row.image ? [row.image] : [],
  };

  return (
    <div>
      <Link
        href="/admin/produits"
        className="mb-5 inline-flex items-center gap-2 text-sm text-muted hover:text-cocoa"
      >
        <ArrowLeft size={15} /> Retour aux produits
      </Link>

      <div className="mb-8 flex flex-wrap items-center gap-5">
        <div
          className="h-20 w-16 shrink-0 rounded-lg bg-sand bg-cover bg-center"
          style={
            row.image ? { backgroundImage: `url('${row.image}')` } : undefined
          }
          aria-hidden="true"
        />
        <div>
          <h1 className="font-serif text-3xl">{row.name}</h1>
          {row.is_active && (
            <a
              href={`/produit/${row.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center gap-1.5 text-sm text-cocoa underline underline-offset-4"
            >
              Voir sur le site <ExternalLink size={13} />
            </a>
          )}
        </div>
      </div>

      <ProductForm product={values} />

      <div className="mt-12 max-w-3xl border-t border-line pt-6">
        <DeleteProductButton id={row.id} name={row.name} />
        <p className="mt-2 text-xs text-muted">
          Les commandes déjà passées conservent le nom et le prix de ce produit.
          Pour simplement le retirer de la boutique, décochez « Visible dans la
          boutique ».
        </p>
      </div>
    </div>
  );
}