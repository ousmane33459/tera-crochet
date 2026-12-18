import type { Metadata } from "next";
import { Clock, Package, ShoppingBag } from "lucide-react";
import { requireAdmin } from "@/lib/admin";

export const metadata: Metadata = {
  title: "Tableau de bord — Administration",
};

export default async function DashboardPage() {
  const { supabase } = await requireAdmin();

  const [orders, pending, products] = await Promise.all([
    supabase.from("orders").select("id", { count: "exact", head: true }),
    supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase.from("products").select("id", { count: "exact", head: true }),
  ]);

  const hasError = Boolean(orders.error || pending.error || products.error);

  const stats = [
    { label: "Commandes", value: orders.count ?? 0, icon: ShoppingBag },
    { label: "En attente de confirmation", value: pending.count ?? 0, icon: Clock },
    { label: "Produits au catalogue", value: products.count ?? 0, icon: Package },
  ];

  return (
    <div>
      <h1 className="font-serif text-3xl">Tableau de bord</h1>
      <p className="mt-2 text-sm text-muted">
        Bienvenue dans l&apos;administration de TERA CROCHET.
      </p>

      {hasError && (
        <p
          role="alert"
          className="mt-6 rounded-xl border border-red-700/30 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          Impossible de lire certaines données. Vérifiez que votre compte figure
          bien dans la table « admins ».
        </p>
      )}

      <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-2xl border border-line bg-white p-6"
          >
            <Icon size={22} strokeWidth={1.5} className="text-gold" />
            <p className="mt-4 font-serif text-4xl text-cocoa">{value}</p>
            <p className="mt-1 text-sm text-muted">{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}