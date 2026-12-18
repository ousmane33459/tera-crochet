"use client";

import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { removeFromCart, setQuantity, useCart } from "@/lib/cart";
import { formatPrice } from "@/utils/format";

export default function CartView() {
  const { items, count, subtotal, delivery, total, hydrated } = useCart();

  // Évite d'afficher « panier vide » une fraction de seconde avant le chargement
  if (!hydrated) {
    return <div className="min-h-[60vh]" aria-hidden="true" />;
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-6 pb-24 pt-40 text-center">
        <ShoppingBag size={44} strokeWidth={1.2} className="mx-auto text-gold" />
        <h1 className="mt-6 font-serif text-4xl">Votre panier est vide</h1>
        <p className="mt-3 text-sm text-muted">
          Découvrez nos créations faites main et trouvez la pièce qui vous
          ressemble.
        </p>
        <Link href="/boutique" className="primary-button mt-8">
          Découvrir la boutique <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-6 pb-24 pt-32 lg:px-10 lg:pt-40">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-serif text-4xl">
          Mon panier{" "}
          <span className="text-lg text-muted">
            ({count} article{count > 1 ? "s" : ""})
          </span>
        </h1>
        <Link
          href="/boutique"
          className="text-sm text-cocoa underline underline-offset-8"
        >
          Continuer mes achats
        </Link>
      </div>

      <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
        {/* Articles */}
        <ul className="flex flex-col gap-5">
          {items.map((item) => {
            const key = { slug: item.slug, size: item.size, color: item.color };
            return (
              <li
                key={`${item.slug}-${item.size}-${item.color}`}
                className="flex gap-4 rounded-2xl border border-line bg-white/40 p-4 sm:gap-6 sm:p-5"
              >
                <Link
                  href={`/produit/${item.product.slug}`}
                  className="h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-sand sm:h-36 sm:w-28"
                  aria-label={item.product.name}
                >
                  <div
                    className="h-full w-full bg-cover bg-center"
                    style={{ backgroundImage: `url('${item.product.image}')` }}
                  />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/produit/${item.product.slug}`}
                        className="font-serif text-lg leading-snug hover:text-cocoa sm:text-xl"
                      >
                        {item.product.name}
                      </Link>
                      <p className="mt-1 text-xs text-muted">
                        Taille : {item.size} · Couleur : {item.color}
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        {formatPrice(item.product.price)} l&apos;unité
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(key)}
                      aria-label={`Retirer ${item.product.name} du panier`}
                      className="shrink-0 text-muted transition hover:text-cocoa"
                    >
                      <Trash2 size={18} strokeWidth={1.5} />
                    </button>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <div className="inline-flex items-center rounded-full border border-line">
                      <button
                        type="button"
                        onClick={() => setQuantity(key, item.quantity - 1)}
                        aria-label="Diminuer la quantité"
                        className="flex h-9 w-9 items-center justify-center"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-7 text-center text-sm">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity(key, item.quantity + 1)}
                        aria-label="Augmenter la quantité"
                        className="flex h-9 w-9 items-center justify-center"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <p className="whitespace-nowrap font-medium text-cocoa">
                      {formatPrice(item.lineTotal)}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {/* Récapitulatif */}
        <aside className="h-fit rounded-2xl border border-line bg-white/40 p-6 lg:sticky lg:top-32">
          <h2 className="font-serif text-2xl">Récapitulatif</h2>

          <dl className="mt-6 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Sous-total</dt>
              <dd>{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Livraison</dt>
              <dd>{formatPrice(delivery)}</dd>
            </div>
          </dl>

          <div className="mt-5 flex items-baseline justify-between border-t border-line pt-5">
            <span className="font-serif text-xl">Total</span>
            <span className="font-serif text-2xl text-cocoa">
              {formatPrice(total)}
            </span>
          </div>

          <Link href="/commande" className="primary-button mt-6 w-full justify-center">
            Passer la commande <ArrowRight size={16} />
          </Link>

          <p className="mt-4 text-xs leading-5 text-muted">
            Les frais de livraison sont indicatifs et seront confirmés lors de
            la commande.
          </p>
        </aside>
      </div>
    </div>
  );
}