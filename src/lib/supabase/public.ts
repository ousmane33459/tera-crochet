import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !key) {
  throw new Error(
    "Variables Supabase manquantes : vérifiez le fichier .env.local à la racine du projet.",
  );
}

// Client « public » : lecture du catalogue uniquement, sans session
export const supabasePublic = createClient(url, key, {
  auth: { persistSession: false },
});