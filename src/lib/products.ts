import { supabasePublic } from "@/lib/supabase/public";
import type { Category, Product } from "@/data/products";

const COLUMNS =
  "slug, name, category, collection, description, price, old_price, image, gallery, sizes, colors, rating, review_count";

type ProductRow = {
  slug: string;
  name: string;
  category: Category;
  collection: string;
  description: string;
  price: number;
  old_price: number | null;
  image: string;
  gallery: string[];
  sizes: string[];
  colors: string[];
  rating: number | null;
  review_count: number;
};

function toProduct(row: ProductRow): Product {
  return {
    slug: row.slug,
    name: row.name,
    category: row.category,
    collection: row.collection,
    description: row.description,
    price: row.price,
    oldPrice: row.old_price ?? undefined,
    image: row.image,
    gallery: row.gallery.length > 0 ? row.gallery : undefined,
    sizes: row.sizes,
    colors: row.colors,
    rating: Number(row.rating ?? 0),
    reviewCount: row.review_count,
  };
}

/** Tout le catalogue actif, du plus récent au plus ancien. */
export async function getProducts(): Promise<Product[]> {
  const { data, error } = await supabasePublic
    .from("products")
    .select(COLUMNS)
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .order("slug", { ascending: true });

  if (error) {
    throw new Error(`Chargement du catalogue impossible : ${error.message}`);
  }
  return (data as unknown as ProductRow[]).map(toProduct);
}

/** Une pièce par son slug, ou null si elle n'existe pas (ou est désactivée). */
export async function getProductBySlug(slug: string): Promise<Product | null> {
  const { data, error } = await supabasePublic
    .from("products")
    .select(COLUMNS)
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    throw new Error(`Chargement du produit impossible : ${error.message}`);
  }
  return data ? toProduct(data as unknown as ProductRow) : null;
}

/** Les pièces mises en avant sur l'accueil (à défaut, les plus récentes). */
export async function getFeaturedProducts(limit = 3): Promise<Product[]> {
  const { data, error } = await supabasePublic
    .from("products")
    .select(COLUMNS)
    .eq("is_active", true)
    .eq("is_featured", true)
    .order("slug", { ascending: true })
    .limit(limit);

  if (error) {
    throw new Error(`Chargement des coups de cœur impossible : ${error.message}`);
  }

  if (!data || data.length === 0) {
    return (await getProducts()).slice(0, limit);
  }
  return (data as unknown as ProductRow[]).map(toProduct);
}