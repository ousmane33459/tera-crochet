import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import { requireAdmin } from "@/lib/admin";
import {
  ORDER_STATUSES,
  PAYMENT_LABELS,
  STATUS_LABELS,
  STATUS_STYLES,
  formatDateTime,
  isUuid,
  type OrderItemRow,
  type OrderRow,
} from "@/lib/orders";
import { formatPrice } from "@/utils/format";
import { updateOrderStatus } from "../actions";

export const metadata: Metadata = {
  title: "Détail de la commande — Administration",
};

export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ maj?: string; erreur?: string; produit?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  const { maj, erreur, produit } = await searchParams;

  if (!isUuid(id)) notFound();

  const [orderResult, itemsResult] = await Promise.all([
    supabase.from("orders").select("*").eq("id", id).maybeSingle(),
    supabase
      .from("order_items")
      .select("*")
      .eq("order_id", id)
      .order("product_name"),
  ]);

  if (!orderResult.data) notFound();

  const order = orderResult.data as OrderRow;
  const items = (itemsResult.data ?? []) as OrderItemRow[];

  const whatsappNumber = order.customer_phone.replace(/\D/g, "");
  const whatsappMessage = encodeURIComponent(
    `Bonjour ${order.customer_name}, nous vous contactons au sujet de votre commande ${order.reference} chez TERA CROCHET.`,
  );

  return (
    <div className="max-w-5xl">
      <Link
        href="/admin/commandes"
        className="mb-5 inline-flex items-center gap-2 text-sm text-muted hover:text-cocoa"
      >
        <ArrowLeft size={15} /> Retour aux commandes
      </Link>

      <div className="flex flex-wrap items-center gap-4">
        <h1 className="font-serif text-3xl">{order.reference}</h1>
        <span
          className={`rounded-full px-3 py-1 text-xs ${STATUS_STYLES[order.status]}`}
        >
          {STATUS_LABELS[order.status]}
        </span>
      </div>
      <p className="mt-2 text-sm text-muted">
        Passée le {formatDateTime(order.created_at)}
      </p>

      {maj && (
        <p
          role="status"
          className="mt-5 rounded-xl border border-green-700/30 bg-green-50 px-4 py-3 text-sm text-green-800"
        >
          Statut mis à jour.
        </p>
      )}
      {erreur === "stock" && (
        <p
          role="alert"
          className="mt-5 rounded-xl border border-red-700/30 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          Stock insuffisant pour «&nbsp;{(produit ?? "un article").slice(0, 100)}&nbsp;».
          Le statut n&apos;a pas été modifié. Mettez à jour le stock dans
          Produits, ou contactez le client.
        </p>
      )}
      {erreur && erreur !== "stock" && (
        <p
          role="alert"
          className="mt-5 rounded-xl border border-red-700/30 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          Le statut n&apos;a pas pu être modifié. Réessayez.
        </p>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          {/* Articles */}
          <section className="overflow-x-auto rounded-2xl border border-line bg-white">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="border-b border-line bg-sand/20 text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-3 font-medium">Article</th>
                  <th className="px-5 py-3 font-medium">Qté</th>
                  <th className="px-5 py-3 text-right font-medium">Prix</th>
                  <th className="px-5 py-3 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} className="border-b border-line last:border-0">
                    <td className="px-5 py-4">
                      <p>{item.product_name}</p>
                      <p className="text-xs text-muted">
                        Taille {item.size} · {item.color}
                      </p>
                    </td>
                    <td className="px-5 py-4">{item.quantity}</td>
                    <td className="whitespace-nowrap px-5 py-4 text-right">
                      {formatPrice(item.unit_price)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right font-medium">
                      {formatPrice(item.line_total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <dl className="space-y-2 border-t border-line px-5 py-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Sous-total</dt>
                <dd>{formatPrice(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Livraison</dt>
                <dd>{formatPrice(order.delivery_fee)}</dd>
              </div>
              <div className="flex justify-between font-serif text-lg text-cocoa">
                <dt>Total</dt>
                <dd>{formatPrice(order.total)}</dd>
              </div>
            </dl>
          </section>

          {/* Client */}
          <section className="rounded-2xl border border-line bg-white p-6 text-sm">
            <h2 className="font-serif text-xl">Client</h2>
            <dl className="mt-4 space-y-3">
              <div>
                <dt className="text-xs text-muted">Nom</dt>
                <dd>{order.customer_name}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Téléphone</dt>
                <dd>
                  <a
                    href={`tel:${order.customer_phone}`}
                    className="text-cocoa underline underline-offset-4"
                  >
                    {order.customer_phone}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Adresse de livraison</dt>
                <dd>
                  {order.address}, {order.city}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Paiement</dt>
                <dd>
                  {PAYMENT_LABELS[order.payment_method] ?? order.payment_method}
                </dd>
              </div>
              {order.notes && (
                <div>
                  <dt className="text-xs text-muted">Précisions du client</dt>
                  <dd className="whitespace-pre-line">{order.notes}</dd>
                </div>
              )}
            </dl>

            <a
              href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm text-white transition hover:brightness-95"
            >
              <FaWhatsapp size={17} /> Contacter sur WhatsApp
            </a>
          </section>
        </div>

        {/* Changement de statut */}
        <aside className="h-fit rounded-2xl border border-line bg-white p-6">
          <h2 className="font-serif text-xl">Statut</h2>
          <form action={updateOrderStatus} className="mt-4 space-y-4">
            <input type="hidden" name="id" value={order.id} />
            <select
              name="status"
              defaultValue={order.status}
              aria-label="Statut de la commande"
              className="w-full rounded-xl border border-line bg-ivory px-4 py-3 text-sm outline-none focus:border-cocoa"
            >
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="w-full rounded-full bg-cocoa py-3 text-sm text-ivory transition hover:bg-cocoa-dark"
            >
              Mettre à jour
            </button>
          </form>

          <div className="mt-5 space-y-2 border-t border-line pt-4 text-xs leading-5 text-muted">
            <p>Parcours habituel : en attente, confirmée, expédiée, livrée.</p>
            <p>
              <span className="font-medium text-ink">Stock :</span> confirmer
              la commande retire les articles du stock des produits suivis ;
              l&apos;annuler ou la remettre en attente les remet en stock.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}