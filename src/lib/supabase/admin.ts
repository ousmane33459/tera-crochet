import "server-only";
import { createClient } from "@supabase/supabase-js";

// Client à pleins pouvoirs : à n'utiliser que dans du code serveur
// (routes API, actions serveur). Ne jamais l'importer dans un composant client.
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;

  if (!url || !key) {
    throw new Error(
      "Variables Supabase manquantes : vérifiez NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SECRET_KEY dans .env.local.",
    );
  }

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}