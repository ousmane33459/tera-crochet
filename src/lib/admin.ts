import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/** Renvoie le contexte admin, ou null si la personne n'est pas un administrateur. */
export async function getAdminContext() {
  const supabase = await createClient();

  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims) return null;

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (isAdmin !== true) return null;

  const email = typeof claims.email === "string" ? claims.email : undefined;
  return { supabase, email };
}

/** À appeler en haut de chaque page ou action d'administration. */
export async function requireAdmin() {
  const context = await getAdminContext();
  if (!context) redirect("/admin/connexion");
  return context;
}