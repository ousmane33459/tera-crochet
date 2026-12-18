"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { isUuid } from "@/lib/orders";
import { PRODUCT_IMAGES_BUCKET, storagePathFromUrl } from "@/lib/storage";
import {
  parseProductForm,
  type ProductFormState,
} from "@/lib/validations/product";

// Fait apparaître les changements sur toute la boutique sans attendre
function refreshStore() {
  revalidatePath("/", "layout");
}

type ImageColumns = { image: string | null; gallery: string[] | null } | null;

function urlsOf(row: ImageColumns): string[] {
  if (!row) return [];
  return [...(row.image ? [row.image] : []), ...(row.gallery ?? [])];
}

// Supprime du stockage les photos qui n'existent plus. Une erreur ici ne
// bloque jamais l'enregistrement : au pire, une photo reste stockée.
async function removeFromStorage(supabase: SupabaseClient, urls: string[]) {
  const paths = [
    ...new Set(
      urls.flatMap((url) => {
        const path = storagePathFromUrl(url);
        return path ? [path] : [];
      }),
    ),
  ];
  if (paths.length === 0) return;

  const { error } = await supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .remove(paths);
  if (error) console.error("[admin] suppression des photos :", error);
}

export async function createProduct(
  _previous: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const { supabase } = await requireAdmin();

  const { input, errors } = parseProductForm(formData);
  if (!input) {
    return {
      error: "Veuillez corriger les champs signalés.",
      fieldErrors: errors,
    };
  }

  const { error } = await supabase.from("products").insert({
    slug: input.slug,
    name: input.name,
    category: input.category,
    collection: input.collection,
    description: input.description,
    price: input.price,
    old_price: input.oldPrice,
    sizes: input.sizes,
    colors: input.colors,
    stock: input.stock,
    is_active: input.isActive,
    is_featured: input.isFeatured,
    image: input.images[0] ?? "",
    gallery: input.images.length > 1 ? input.images : [],
  });

  if (error) {
    if (error.code === "23505") {
      return {
        error: "Un produit utilise déjà cette adresse.",
        fieldErrors: { slug: "Cette adresse est déjà utilisée." },
      };
    }
    console.error("[admin] création du produit :", error);
    return { error: "Impossible d'enregistrer le produit. Réessayez." };
  }

  refreshStore();
  redirect("/admin/produits?ok=cree");
}

export async function updateProduct(
  _previous: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const { supabase } = await requireAdmin();

  const id = String(formData.get("id") ?? "");
  if (!isUuid(id)) return { error: "Produit introuvable." };

  const { input, errors } = parseProductForm(formData);
  if (!input) {
    return {
      error: "Veuillez corriger les champs signalés.",
      fieldErrors: errors,
    };
  }

  // Photos actuelles, pour supprimer plus tard celles qui ont été retirées
  const { data: previous } = await supabase
    .from("products")
    .select("image, gallery")
    .eq("id", id)
    .maybeSingle();

  // L'adresse (slug) n'est volontairement pas modifiable : les liens existants restent valides.
  const { data, error } = await supabase
    .from("products")
    .update({
      name: input.name,
      category: input.category,
      collection: input.collection,
      description: input.description,
      price: input.price,
      old_price: input.oldPrice,
      sizes: input.sizes,
      colors: input.colors,
      stock: input.stock,
      is_active: input.isActive,
      is_featured: input.isFeatured,
      image: input.images[0] ?? "",
      gallery: input.images.length > 1 ? input.images : [],
    })
    .eq("id", id)
    .select("id");

  if (error) {
    console.error("[admin] modification du produit :", error);
    return { error: "Impossible d'enregistrer les modifications. Réessayez." };
  }
  if (!data || data.length === 0) {
    return { error: "Produit introuvable." };
  }

  const kept = new Set(input.images);
  await removeFromStorage(
    supabase,
    urlsOf(previous as ImageColumns).filter((url) => !kept.has(url)),
  );

  refreshStore();
  redirect("/admin/produits?ok=maj");
}

export async function toggleProductActive(formData: FormData) {
  const { supabase } = await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const makeActive = formData.get("active") === "true";
  if (!isUuid(id)) redirect("/admin/produits");

  const { error } = await supabase
    .from("products")
    .update({ is_active: makeActive })
    .eq("id", id);

  if (error) {
    console.error("[admin] activation du produit :", error);
    redirect("/admin/produits?erreur=1");
  }

  refreshStore();
  redirect("/admin/produits?ok=maj");
}

export async function deleteProduct(formData: FormData) {
  const { supabase } = await requireAdmin();

  const id = String(formData.get("id") ?? "");
  if (!isUuid(id)) redirect("/admin/produits");

  const { data: previous } = await supabase
    .from("products")
    .select("image, gallery")
    .eq("id", id)
    .maybeSingle();

  // Les commandes passées conservent le nom et le prix de l'article.
  const { error } = await supabase.from("products").delete().eq("id", id);

  if (error) {
    console.error("[admin] suppression du produit :", error);
    redirect("/admin/produits?erreur=1");
  }

  await removeFromStorage(supabase, urlsOf(previous as ImageColumns));

  refreshStore();
  redirect("/admin/produits?ok=supprime");
}