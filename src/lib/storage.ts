export const PRODUCT_IMAGES_BUCKET = "product-images";
export const MAX_IMAGES = 8;

// Aucun guillemet, espace, parenthèse ni antislash : l'adresse est ensuite
// placée dans du CSS (background-image), elle doit donc être « propre ».
const SAFE_URL = /^[A-Za-z0-9\-._~:/%?=&+@]+$/;

export function publicImagePrefix(): string {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${PRODUCT_IMAGES_BUCKET}/`;
}

/** Accepte les photos du dossier /images (site) et celles de notre stockage. */
export function isAllowedImage(url: string): boolean {
  if (url.length > 500 || !SAFE_URL.test(url)) return false;
  return url.startsWith("/images/") || url.startsWith(publicImagePrefix());
}

/** Chemin d'une photo dans le stockage, ou null si ce n'est pas une photo du stockage. */
export function storagePathFromUrl(url: string): string | null {
  const prefix = publicImagePrefix();
  if (!url.startsWith(prefix)) return null;
  try {
    return decodeURIComponent(url.slice(prefix.length));
  } catch {
    return null;
  }
}