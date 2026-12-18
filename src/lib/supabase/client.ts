import { createBrowserClient } from "@supabase/ssr";

// Client « navigateur » : utilisé pour envoyer les photos avec la session de l'administrateur.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}