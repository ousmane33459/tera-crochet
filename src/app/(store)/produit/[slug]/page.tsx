import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductDetail from "@/components/products/ProductDetail";
import ProductCard from "@/components/products/ProductCard";
import { getProductBySlug, getProducts } from "@/lib/products";

// Les fiches sont régénérées au plus toutes les 60 secondes
export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Produit introuvable — TERA CROCHET" };
  return {
    title: `${product.name} — TERA CROCHET`,
    description: product.description,
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const all = await getProducts();

  // Pièces similaires : même catégorie d'abord, puis les autres
  const related = [
    ...all.filter(
      (p) => p.slug !== product.slug && p.category === product.category,
    ),
    ...all.filter(
      (p) => p.slug !== product.slug && p.category !== product.category,
    ),
  ].slice(0, 3);

  return (
    <>
      <ProductDetail product={product} />

      <section className="bg-sand/30 px-6 py-20 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="section-heading !mb-10">
            <span className="eyebrow">À DÉCOUVRIR AUSSI</span>
            <h2 className="section-title">Vous aimerez aussi</h2>
          </div>
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}