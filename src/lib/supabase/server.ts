import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Client « utilisateur connecté » pour les pages serveur, actions et routes API.
// À recréer à chaque requête (ne jamais le stocker dans une variable globale).
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Appelé depuis un composant serveur : impossible d'écrire des
            // cookies ici. Sans danger, car le proxy rafraîchit la session.
          }
        },
      },
    },
  );
}