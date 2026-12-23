import type { Metadata } from "next";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  ChevronRight,
  Clock,
  MapPin,
  ShoppingBag,
  TriangleAlert,
  Users,
  Wallet,
} from "lucide-react";
import RevenueChart from "@/components/admin/RevenueChart";
import { requireAdmin } from "@/lib/admin";
import { ORDER_STATUSES, STATUS_LABELS, STATUS_STYLES } from "@/lib/orders";
import {
  PERIODS,
  getRange,
  isPeriodKey,
  percentChange,
  type PeriodKey,
  type Stats,
} from "@/lib/stats";
import { formatPrice } from "@/utils/format";

export const metadata: Metadata = {
  title: "Tableau de bord — Administration",
};

function Delta({ value }: { value: number | null }) {
  if (value === null) return null;
  const positive = value >= 0;
  const Icon = positive ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] ${
        positive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
      }`}
    >
      <Icon size={12} />
      {positive ? "+" : ""}
      {Math.round(value)} %
    </span>
  );
}

function KpiCard({
  label,
  value,
  icon: Icon,
  delta,
  hint,
}: {
  label: string;
  value: string;
  icon: LucideIcon;
  delta?: number | null;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl border border-line bg-white p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <Icon size={20} strokeWidth={1.5} className="text-gold" />
        <Delta value={delta ?? null} />
      </div>
      <p className="mt-3 break-words font-serif text-xl text-cocoa sm:text-3xl">
        {value}
      </p>
      <p className="mt-1 text-xs text-muted sm:text-sm">{label}</p>
      {hint && <p className="mt-1 text-[11px] leading-4 text-muted">{hint}</p>}
    </div>
  );
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ periode?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const { periode } = await searchParams;

  const period: PeriodKey = isPeriodKey(periode) ? periode : "7j";
  const range = getRange(period);

  const [currentResult, previousResult, pendingResult] = await Promise.all([
    supabase.rpc("admin_stats", {
      p_from: range.from.toISOString(),
      p_to: range.to.toISOString(),
    }),
    range.previous
      ? supabase.rpc("admin_stats", {
          p_from: range.previous.from.toISOString(),
          p_to: range.previous.to.toISOString(),
        })
      : Promise.resolve(null),
    supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
  ]);

  const stats = (currentResult.data ?? null) as Stats | null;
  const previous = (previousResult?.data ?? null) as Stats | null;
  const pendingCount = pendingResult.count ?? 0;

  const avgBasket =
    stats && stats.revenue_orders_count > 0
      ? Math.round(stats.revenue / stats.revenue_orders_count)
      : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl">Tableau de bord</h1>
        <p className="mt-1 text-sm text-muted">Vue d&apos;ensemble de la boutique.</p>
      </div>

      {/* Choix de la période */}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        {PERIODS.map((p) => (
          <Link
            key={p.key}
            href={`/admin/dashboard?periode=${p.key}`}
            aria-current={p.key === period ? "true" : undefined}
            className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2.5 text-sm transition ${
              p.key === period
                ? "bg-[#1B2336] text-white"
                : "border border-line bg-white hover:bg-sand/40"
            }`}
          >
            {p.label}
          </Link>
        ))}
      </div>

      {/* Commandes à traiter (toutes périodes) */}
      {pendingCount > 0 && (
        <Link
          href="/admin/commandes?statut=pending"
          className="flex items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-900 transition active:bg-amber-100"
        >
          <span className="flex items-center gap-3">
            <Clock size={22} strokeWidth={1.6} />
            <span>
              <span className="block font-medium">
                {pendingCount} commande{pendingCount > 1 ? "s" : ""} à traiter
              </span>
              <span className="block text-xs">En attente de confirmation</span>
            </span>
          </span>
          <ChevronRight size={20} />
        </Link>
      )}

      {!stats ? (
        <p
          role="alert"
          className="rounded-xl border border-red-700/30 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          Impossible de charger les statistiques. Vérifiez que le script SQL
          des statistiques a bien été exécuté et que votre compte figure dans la
          table « admins ».
        </p>
      ) : (
        <>
          {/* Chiffres clés */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <KpiCard
              label="Chiffre d'affaires"
              value={formatPrice(stats.revenue)}
              icon={Wallet}
              delta={previous ? percentChange(stats.revenue, previous.revenue) : null}
              hint={`Dont livré : ${formatPrice(stats.delivered_revenue)}`}
            />
            <KpiCard
              label="Commandes"
              value={String(stats.orders_count)}
              icon={ShoppingBag}
              delta={
                previous
                  ? percentChange(stats.orders_count, previous.orders_count)
                  : null
              }
              hint="Hors annulées"
            />
            <KpiCard
              label="Panier moyen"
              value={formatPrice(avgBasket)}
              icon={Wallet}
              hint="Par commande confirmée"
            />
            <KpiCard
              label="Clients"
              value={String(stats.customers_count)}
              icon={Users}
              hint="Numéros différents"
            />
          </div>

          <p className="-mt-2 text-xs leading-5 text-muted">
            Le chiffre d&apos;affaires compte les commandes confirmées,
            expédiées et livrées. Les commandes en attente et annulées n&apos;en
            font pas partie.
          </p>

          {/* Ventes par jour */}
          {stats.daily.length > 0 && (
            <section className="rounded-2xl border border-line bg-white p-5">
              <h2 className="font-serif text-xl">Ventes par jour</h2>
              <div className="mt-4">
                <RevenueChart data={stats.daily} />
              </div>
            </section>
          )}

          {/* Commandes par statut */}
          <section className="rounded-2xl border border-line bg-white p-5">
            <h2 className="font-serif text-xl">Commandes par statut</h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {ORDER_STATUSES.map((status) => (
                <Link
                  key={status}
                  href={`/admin/commandes?statut=${status}`}
                  className="rounded-xl border border-line p-3 transition active:bg-sand/30"
                >
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] ${STATUS_STYLES[status]}`}
                  >
                    {STATUS_LABELS[status]}
                  </span>
                  <p className="mt-2 font-serif text-2xl">
                    {stats.status_counts[status] ?? 0}
                  </p>
                </Link>
              ))}
            </div>
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Produits populaires */}
            <section className="rounded-2xl border border-line bg-white p-5">
              <h2 className="font-serif text-xl">Produits les plus vendus</h2>
              {stats.top_products.length === 0 ? (
                <p className="mt-4 text-sm text-muted">
                  Pas encore de vente sur cette période.
                </p>
              ) : (
                <ol className="mt-4 divide-y divide-line">
                  {stats.top_products.map((product, index) => (
                    <li
                      key={product.name}
                      className="flex items-center gap-3 py-3 text-sm"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sand/50 text-xs text-cocoa">
                        {index + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate">{product.name}</span>
                        <span className="block text-xs text-muted">
                          {product.quantity} vendu{product.quantity > 1 ? "s" : ""}
                        </span>
                      </span>
                      <span className="whitespace-nowrap font-medium">
                        {formatPrice(product.revenue)}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </section>

            {/* Villes */}
            <section className="rounded-2xl border border-line bg-white p-5">
              <h2 className="font-serif text-xl">Villes</h2>
              {stats.top_cities.length === 0 ? (
                <p className="mt-4 text-sm text-muted">
                  Pas encore de commande sur cette période.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-line">
                  {stats.top_cities.map((city) => (
                    <li
                      key={city.city}
                      className="flex items-center justify-between gap-3 py-3 text-sm"
                    >
                      <span className="flex items-center gap-2">
                        <MapPin size={15} className="text-gold" />
                        {city.city}
                      </span>
                      <span className="text-muted">
                        {city.orders} commande{city.orders > 1 ? "s" : ""}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* Stock faible */}
          {stats.low_stock.length > 0 && (
            <section className="rounded-2xl border border-amber-300 bg-amber-50 p-5">
              <h2 className="flex items-center gap-2 font-serif text-xl text-amber-900">
                <TriangleAlert size={19} /> Stock faible
              </h2>
              <ul className="mt-3 divide-y divide-amber-200">
                {stats.low_stock.map((product) => (
                  <li key={product.id}>
                    <Link
                      href={`/admin/produits/${product.id}`}
                      className="flex items-center justify-between gap-3 py-3 text-sm text-amber-950"
                    >
                      <span className="truncate">{product.name}</span>
                      <span className="whitespace-nowrap font-medium">
                        {product.stock === 0
                          ? "Rupture"
                          : `${product.stock} restant${product.stock > 1 ? "s" : ""}`}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}