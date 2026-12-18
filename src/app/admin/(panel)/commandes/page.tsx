import type { Metadata } from "next";
import Link from "next/link";
import { Download } from "lucide-react";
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

  let query = supabase
    .from("orders")
    .select(
      "id, reference, customer_name, customer_phone, city, total, status, created_at",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range(from, from + PAGE_SIZE - 1);

  if (status) query = query.eq("status", status);

  const { data, count, error } = await query;

  const rows = (data ?? []) as ListRow[];
  const totalCount = count ?? 0;
  const pageCount = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const hrefFor = (s: OrderStatus | null, p = 1) => {
    const params = new URLSearchParams();
    if (s) params.set("statut", s);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return `/admin/commandes${qs ? `?${qs}` : ""}`;
  };

  const exportHref = `/admin/export/commandes${status ? `?statut=${status}` : ""}`;

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl">Commandes</h1>
          <p className="mt-2 text-sm text-muted">
            {totalCount} commande{totalCount > 1 ? "s" : ""}
            {status ? ` · ${STATUS_LABELS[status].toLowerCase()}` : ""}
          </p>
        </div>

        <a
          href={exportHref}
          className="inline-flex items-center gap-2 rounded-full bg-cocoa px-5 py-3 text-sm text-ivory transition hover:bg-cocoa-dark"
        >
          <Download size={16} /> Exporter en Excel
        </a>
      </div>

      {/* Filtres par statut */}
      <div className="mt-6 flex flex-wrap gap-2">
        {[null, ...ORDER_STATUSES].map((s) => {
          const active = s === status;
          return (
            <Link
              key={s ?? "all"}
              href={hrefFor(s)}
              className={`rounded-full px-4 py-2 text-sm transition ${
                active
                  ? "bg-[#1B2336] text-white"
                  : "border border-line bg-white hover:bg-sand/40"
              }`}
            >
              {s ? STATUS_LABELS[s] : "Toutes"}
            </Link>
          );
        })}
      </div>

      {error && (
        <p
          role="alert"
          className="mt-6 rounded-xl border border-red-700/30 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          Impossible de charger les commandes. Vérifiez que votre compte figure
          bien dans la table « admins ».
        </p>
      )}

      {/* Tableau */}
      <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-white">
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

            {rows.length === 0 && !error && (
              <tr>
                <td colSpan={6} className="px-5 py-14 text-center text-muted">
                  Aucune commande pour le moment.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pageCount > 1 && (
        <div className="mt-6 flex items-center justify-between text-sm">
          {currentPage > 1 ? (
            <Link
              href={hrefFor(status, currentPage - 1)}
              className="rounded-full border border-line bg-white px-4 py-2 hover:bg-sand/40"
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
              className="rounded-full border border-line bg-white px-4 py-2 hover:bg-sand/40"
            >
              Suivant →
            </Link>
          ) : (
            <span />
          )}
        </div>
      )}
    </div>
  );
}