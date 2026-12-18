export type Category = "femme" | "homme" | "accessoires";

export type Product = {
  slug: string;
  name: string;
  category: Category;
  collection: string;
  description: string;
  price: number;
  oldPrice?: number;
  image: string;
  gallery?: string[];
  sizes: string[];
  colors: string[];
  rating: number;
  reviewCount: number;
};

export const categoryLabels: Record<Category, string> = {
  femme: "Femme",
  homme: "Homme",
  accessoires: "Accessoires",
};

// Tailles proposées dans l'administration
export const SIZE_OPTIONS = ["XS", "S", "M", "L", "XL", "XXL", "Unique"] as const;

// Couleurs proposées dans l'administration, avec leur pastille d'affichage
export const colorHex: Record<string, string> = {
  Marron: "#754323",
  Beige: "#E9D3B8",
  Noir: "#1F1B18",
  Blanc: "#FFFFFF",
  Écru: "#F3EBDD",
  Camel: "#C19A6B",
  Orange: "#D9822B",
  Jaune: "#E8C547",
  Rouge: "#B3262E",
  Bordeaux: "#6D1F2F",
  Rose: "#E8A0B4",
  Vert: "#4C7A4F",
  Bleu: "#2F5D8C",
  Violet: "#6B4E9B",
  Gris: "#8E8E8E",
};

export function getDiscount(product: Product): number | null {
  if (!product.oldPrice) return null;
  return Math.round((1 - product.price / product.oldPrice) * 100);
}