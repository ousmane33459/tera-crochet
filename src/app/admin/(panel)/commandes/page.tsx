import type { Metadata } from "next";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import {
  Check,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Download,
  RefreshCw,
  ShoppingCart,
  X,
} from "lucide-react";
import AdminBanner from "@/components/admin/AdminBanner";
import { requireAdmin } from "@/lib/admin";
import {
  ORDER_STATUSES,
  STATUS_LABELS,
  STATUS_STYLES,
  formatDateTime,
  isOrderStatus,
  type OrderRow,
  type OrderStatus,
} from "@/lib/orders";
import { formatPrice } from "@/utils/format";

export const metadata: Metadata = {
  title: "Commandes — Administration",
};

const PAGE_SIZE = 20;

type ListRow = Pick<
  OrderRow,
  | "id"
  | "reference"
  | "customer_name"
  | "customer_phone"
  | "city"
  | "total"
  | "status"
  | "created_at"
>;

const TONES = {
  blue: {
    card: "from-sky-50 to-sky-100/70",
    badge: "bg-[#1B2336]",
    wave: "fill-sky-200/80",
  },
  green: {
    card: "from-emerald-50 to-emerald-100/70",
    badge: "bg-emerald-500",
    wave: "fill-emerald-200/80",
  },
  amber: {
    card: "from-amber-50 to-amber-100/70",
    badge: "bg-amber-500",
    wave: "fill-amber-200/80",
  },
  red: {
    card: "from-rose-50 to-rose-100/70",
    badge: "bg-red-500",
    wave: "fill-rose-200/80",
  },
} as const;

function StatTile({
  tone,
  icon: Icon,
  value,
  label,
}: {
  tone: keyof typeof TONES;
  icon: LucideIcon;
  value: number;
  label: string;
}) {
  const t = TONES[tone];
  return (
    <div
      className={`relative flex flex-col items-center overflow-hidden rounded-2xl bg-gradient-to-b px-1.5 pb-7 pt-4 text-center shadow-sm ${t.card}`}
    >
      <span
        className={`flex h-10 w-10 items-center justify-center rounded-full text-white sm:h-12 sm:w-12 ${t.badge}`}
      >
        <Icon size={20} strokeWidth={2.2} />
      </span>
      <p className="mt-2 font-serif text-2xl text-ink sm:text-3xl">{value}</p>
      <p className="mt-0.5 text-[11px] leading-tight text-ink/70 sm:text-sm">
        {label}
      </p>
      <svg
        viewBox="0 0 100 20"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-5 w-full"
      >
        <path
          className={t.wave}
          d="M0 10 Q 12 0 25 8 T 50 8 T 75 8 T 100 6 V20 H0 Z"
        />
      </svg>
    </div>
  );
}

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ statut?: string; page?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const { statut, page } = await searchParams;

  const status = isOrderStatus(statut) ? statut : null;
  const currentPage = Math.max(1, Number.parseInt(page ?? "1", 10) || 1);
  const from = (currentPage - 1) * PAGE_SIZE;

  let listQuery = supabase
    .from("orders")
    .select(
      "id, reference, customer_name, customer_phone, city, total, status, created_at",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range(from, from + PAGE_SIZE - 1);

  if (status) listQuery = listQuery.eq("status", status);

  const countOrders = () =>
    supabase.from("orders").select("id", { count: "exact", head: true });

  const [listResult, totalResult, validatedResult, pendingResult, cancelledResult] =
    await Promise.all([
      listQuery,
      countOrders(),
      countOrders().in("status", ["confirmed", "shipped", "delivered"]),
      countOrders().eq("status", "pending"),
      countOrders().eq("status", "cancelled"),
    ]);

  const { data, count, error } = listResult;
  const rows = (data ?? []) as ListRow[];
  const listCount = count ?? 0;
  const pageCount = Math.max(1, Math.ceil(listCount / PAGE_SIZE));

  const hrefFor = (s: OrderStatus | null, p = 1) => {
    const params = new URLSearchParams();
    if (s) params.set("statut", s);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return `/admin/commandes${qs ? `?${qs}` : ""}`;
  };

  const exportHref = `/admin/export/commandes${status ? `?statut=${status}` : ""}`;
  const emptyMessage = status
    ? `Aucune commande « ${STATUS_LABELS[status].toLowerCase()} » pour le moment.`
    : "Les commandes apparaîtront ici dès qu'elles seront passées.";

  return (
    <div className="space-y-5">
      <AdminBanner />

      {/* Cartes de synthèse */}
      <div>
        <div className="grid grid-cols-4 gap-2 sm:gap-4">
          <StatTile
            tone="blue"
            icon={ShoppingCart}
            value={totalResult.count ?? 0}
            label="Total commandes"
          />
          <StatTile
            tone="green"
            icon={Check}
            value={validatedResult.count ?? 0}
            label="Confirmées"
          />
          <StatTile
            tone="amber"
            icon={Clock}
            value={pendingResult.count ?? 0}
            label="En attente"
          />
          <StatTile
            tone="red"
            icon={X}
            value={cancelledResult.count ?? 0}
            label="Annulées"
          />
        </div>
        <p className="mt-2 px-1 text-[11px] leading-4 text-muted">
          « Confirmées » compte les commandes confirmées, expédiées et livrées.
        </p>
      </div>

      {/* Liste des commandes */}
      <section className="rounded-3xl bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="flex items-center gap-3 font-serif text-2xl">
            <ClipboardList size={26} strokeWidth={1.6} />
            Commandes
          </h1>

          <a
            href={exportHref}
            className="inline-flex items-center gap-2 rounded-full bg-[#1B2336] px-4 py-3 text-sm text-white transition hover:bg-[#2A3550]"
          >
            <Download size={17} />
            <span>
              Exporter
              <span className="hidden min-[380px]:inline"> en Excel</span>
            </span>
          </a>
        </div>

        {/* Filtres par statut */}
        <div className="-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
          {[null, ...ORDER_STATUSES].map((s) => {
            const active = s === status;
            return (
              <Link
                key={s ?? "all"}
                href={hrefFor(s)}
                aria-current={active ? "true" : undefined}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2.5 text-sm transition ${
                  active
                    ? "bg-[#1B2336] text-white"
                    : "border border-line bg-white text-ink/80 hover:bg-sand/40"
                }`}
              >
                {active && <Check size={16} />}
                {s ? STATUS_LABELS[s] : "Toutes"}
              </Link>
            );
          })}
        </div>

        {error && (
          <p
            role="alert"
            className="mt-5 rounded-xl border border-red-700/30 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            Impossible de charger les commandes. Vérifiez que votre compte
            figure bien dans la table « admins ».
          </p>
        )}

        {/* Cartes (téléphone) */}
        {rows.length > 0 && (
          <ul className="mt-5 space-y-3 md:hidden">
            {rows.map((order) => (
              <li key={order.id}>
                <Link
                  href={`/admin/commandes/${order.id}`}
                  className="block rounded-2xl border border-line p-4 transition active:bg-sand/20"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-cocoa">{order.reference}</p>
                      <p className="mt-0.5 text-xs text-muted">
                        {formatDateTime(order.created_at)}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs ${STATUS_STYLES[order.status]}`}
                    >
                      {STATUS_LABELS[order.status]}
                    </span>
                  </div>

                  <div className="mt-3 flex items-end justify-between gap-3">
                    <div className="min-w-0 text-sm">
                      <p className="truncate">{order.customer_name}</p>
                      <p className="text-xs text-muted">
                        {order.city} · {order.customer_phone}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <p className="whitespace-nowrap font-medium">
                        {formatPrice(order.total)}
                      </p>
                      <ChevronRight size={18} className="text-muted" />
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}

        {/* Tableau (tablette et ordinateur) */}
        {rows.length > 0 && (
          <div className="mt-5 hidden overflow-x-auto rounded-2xl border border-line md:block">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-line bg-sand/20 text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-3 font-medium">Référence</th>
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3 font-medium">Client</th>
                  <th className="px-5 py-3 font-medium">Ville</th>
                  <th className="px-5 py-3 text-right font-medium">Total</th>
                  <th className="px-5 py-3 font-medium">Statut</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((order) => (
                  <tr key={order.id} className="border-b border-line last:border-0">
                    <td className="px-5 py-4">
                      <Link
                        href={`/admin/commandes/${order.id}`}
                        className="font-medium text-cocoa underline-offset-4 hover:underline"
                      >
                        {order.reference}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-muted">
                      {formatDateTime(order.created_at)}
                    </td>
                    <td className="px-5 py-4">
                      <p>{order.customer_name}</p>
                      <p className="text-xs text-muted">{order.customer_phone}</p>
                    </td>
                    <td className="px-5 py-4">{order.city}</td>
                    <td className="whitespace-nowrap px-5 py-4 text-right font-medium">
                      {formatPrice(order.total)}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-xs ${STATUS_STYLES[order.status]}`}
                      >
                        {STATUS_LABELS[order.status]}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Aucune commande */}
        {rows.length === 0 && !error && (
          <div className="mt-6 flex flex-col items-center px-2 py-8 text-center">
            <span className="relative flex h-24 w-24 items-center justify-center rounded-full bg-sky-50">
              <ClipboardCheck
                size={52}
                strokeWidth={1.3}
                className="text-[#1B2336]"
              />
              <span className="absolute bottom-1 right-1 flex h-8 w-8 items-center justify-center rounded-full bg-[#1B2336] text-white">
                <Check size={18} strokeWidth={2.5} />
              </span>
            </span>
            <p className="mt-5 font-serif text-xl">
              Aucune commande pour le moment
            </p>
            <p className="mt-2 max-w-xs text-sm leading-6 text-muted">
              {emptyMessage}
            </p>
            <a
              href={hrefFor(status, currentPage)}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1B2336] px-7 py-3 text-sm text-white transition hover:bg-[#2A3550]"
            >
              <RefreshCw size={16} /> Actualiser
            </a>
          </div>
        )}

        {/* Pagination */}
        {pageCount > 1 && (
          <div className="mt-6 flex items-center justify-between gap-2 text-sm">
            {currentPage > 1 ? (
              <Link
                href={hrefFor(status, currentPage - 1)}
                className="rounded-full border border-line px-4 py-2.5 hover:bg-sand/40"
              >
                ← Précédent
              </Link>
            ) : (
              <span />
            )}
            <span className="text-muted">
              Page {currentPage} sur {pageCount}
            </span>
            {currentPage < pageCount ? (
              <Link
                href={hrefFor(status, currentPage + 1)}
                className="rounded-full border border-line px-4 py-2.5 hover:bg-sand/40"
              >
                Suivant →
              </Link>
            ) : (
              <span />
            )}
          </div>
        )}
      </section>
    </div>
  );
}