import {
  categoryLabels,
  colorHex,
  SIZE_OPTIONS,
  type Category,
} from "@/data/products";
import { isAllowedImage, MAX_IMAGES } from "@/lib/storage";

export const COLOR_OPTIONS = Object.keys(colorHex);

export type ProductInput = {
  slug: string;
  name: string;
  category: Category;
  collection: string;
  description: string;
  price: number;
  oldPrice: number | null;
  sizes: string[];
  colors: string[];
  stock: number | null;
  isActive: boolean;
  isFeatured: boolean;
  images: string[];
};

export type ProductErrors = Partial<Record<keyof ProductInput, string>>;

export type ProductFormState = {
  error?: string;
  fieldErrors?: ProductErrors;
};

export type ProductFormValues = ProductInput & { id: string };

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_PRICE = 10_000_000;

export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

/** "" -> null, entier -> nombre, autre chose -> "invalid" */
function optionalInteger(raw: string): number | null | "invalid" {
  const cleaned = raw.replace(/\s/g, "");
  if (cleaned === "") return null;
  const value = Number(cleaned);
  return Number.isInteger(value) ? value : "invalid";
}

export function parseProductForm(formData: FormData): {
  input: ProductInput | null;
  errors: ProductErrors;
} {
  const errors: ProductErrors = {};

  const name = text(formData, "name");
  if (name.length < 2 || name.length > 100) {
    errors.name = "Le nom doit contenir entre 2 et 100 caractères.";
  }

  let slug = text(formData, "slug");
  if (slug === "") slug = slugify(name);
  if (!SLUG_PATTERN.test(slug) || slug.length > 80) {
    errors.slug =
      "Adresse invalide : lettres minuscules, chiffres et tirets uniquement.";
  }

  const categoryRaw = text(formData, "category");
  if (!(Object.keys(categoryLabels) as string[]).includes(categoryRaw)) {
    errors.category = "Choisissez une catégorie.";
  }

  const collection = text(formData, "collection");
  if (collection.length > 80) {
    errors.collection = "80 caractères maximum.";
  }

  const description = text(formData, "description");
  if (description.length > 2000) {
    errors.description = "2 000 caractères maximum.";
  }

  const priceRaw = optionalInteger(text(formData, "price"));
  let price = 0;
  if (
    priceRaw === null ||
    priceRaw === "invalid" ||
    priceRaw <= 0 ||
    priceRaw > MAX_PRICE
  ) {
    errors.price = "Saisissez un prix entier supérieur à 0 (en FCFA).";
  } else {
    price = priceRaw;
  }

  const oldPriceRaw = optionalInteger(text(formData, "oldPrice"));
  let oldPrice: number | null = null;
  if (
    oldPriceRaw === "invalid" ||
    (oldPriceRaw !== null && (oldPriceRaw <= price || oldPriceRaw > MAX_PRICE))
  ) {
    errors.oldPrice =
      "L'ancien prix doit être supérieur au prix actuel (laissez vide s'il n'y a pas de promotion).";
  } else {
    oldPrice = oldPriceRaw;
  }

  const stockRaw = optionalInteger(text(formData, "stock"));
  let stock: number | null = null;
  if (
    stockRaw === "invalid" ||
    (stockRaw !== null && (stockRaw < 0 || stockRaw > 100000))
  ) {
    errors.stock =
      "Le stock doit être un nombre entier positif (laissez vide pour ne pas suivre le stock).";
  } else {
    stock = stockRaw;
  }

  const chosenSizes = new Set(
    formData.getAll("sizes").filter((v): v is string => typeof v === "string"),
  );
  const sizes: string[] = SIZE_OPTIONS.filter((s) => chosenSizes.has(s));
  if (sizes.length === 0) {
    errors.sizes = "Choisissez au moins une taille.";
  }

  const chosenColors = new Set(
    formData.getAll("colors").filter((v): v is string => typeof v === "string"),
  );
  const colors = COLOR_OPTIONS.filter((c) => chosenColors.has(c));
  if (colors.length === 0) {
    errors.colors = "Choisissez au moins une couleur.";
  }

  const isActive = formData.get("isActive") === "on";

  // Photos : liste d'adresses envoyée par le formulaire (champ caché)
  let images: string[] = [];
  try {
    const parsed: unknown = JSON.parse(text(formData, "images") || "[]");
    if (
      !Array.isArray(parsed) ||
      !parsed.every((item): item is string => typeof item === "string")
    ) {
      throw new Error("format");
    }
    images = [...new Set(parsed)];
  } catch {
    errors.images = "La liste des photos est invalide. Rechargez la page.";
  }

  if (!errors.images) {
    if (images.length > MAX_IMAGES) {
      errors.images = `${MAX_IMAGES} photos maximum.`;
    } else if (!images.every(isAllowedImage)) {
      errors.images =
        "Une des photos n'est pas valide. Retirez-la puis ajoutez-la de nouveau.";
    } else if (isActive && images.length === 0) {
      errors.images =
        "Ajoutez au moins une photo pour rendre le produit visible.";
    }
  }

  if (Object.keys(errors).length > 0) {
    return { input: null, errors };
  }

  return {
    input: {
      slug,
      name,
      category: categoryRaw as Category,
      collection,
      description,
      price,
      oldPrice,
      sizes,
      colors,
      stock,
      isActive,
      isFeatured: formData.get("isFeatured") === "on",
      images,
    },
    errors,
  };
}