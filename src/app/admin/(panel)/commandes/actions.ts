"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { isOrderStatus, isUuid } from "@/lib/orders";

const STOCK_MARKER = "STOCK_INSUFFISANT:";

export async function updateOrderStatus(formData: FormData) {
  // Vérifie à nouveau que la personne est bien administrateur
  const { supabase } = await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const status = formData.get("status");

  if (!isUuid(id) || !isOrderStatus(status)) {
    redirect("/admin/commandes");
  }

  // Changement de statut + mise à jour du stock en une seule opération
  const { error } = await supabase.rpc("set_order_status", {
    p_order_id: id,
    p_status: status,
  });

  if (error) {
    const index = error.message.indexOf(STOCK_MARKER);
    if (index !== -1) {
      const product = error.message.slice(index + STOCK_MARKER.length).trim();
      redirect(
        `/admin/commandes/${id}?erreur=stock&produit=${encodeURIComponent(product)}`,
      );
    }

    console.error("[admin] changement de statut :", error);
    redirect(`/admin/commandes/${id}?erreur=1`);
  }

  revalidatePath("/admin/commandes");
  revalidatePath(`/admin/commandes/${id}`);
  revalidatePath("/admin/produits");
  revalidatePath("/admin/dashboard");
  redirect(`/admin/commandes/${id}?maj=1`);
}