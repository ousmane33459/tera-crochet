"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, ChevronRight, Minus, Plus, Star } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import FavoriteButton from "@/components/products/FavoriteButton";
import { colorHex, getDiscount, type Product } from "@/data/products";
import { addToCart } from "@/lib/cart";
import { WHATSAPP_URL } from "@/lib/constants";
import { formatPrice } from "@/utils/format";

export default function ProductDetail({ product }: { product: Product }) {
  const images = product.gallery?.length ? product.gallery : [product.image];
  const discount = getDiscount(product);
  const hasReviews = product.reviewCount > 0;

  const [activeImage, setActiveImage] = useState(0);
  const [size, setSize] = useState(product.sizes[0]);
  const [color, setColor] = useState(product.colors[0]);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState<{
    text: string;
    showCartLink?: boolean;
  } | null>(null);

  const handleAddToCart = () => {
    addToCart({ slug: product.slug, size, color, quantity });
    setMessage({
      text: `${product.name} (taille ${size}, ${color}) a été ajouté au panier.`,
      showCartLink: true,
    });
  };

  const whatsappMessage = encodeURIComponent(
    `Bonjour, je souhaite des informations sur « ${product.name} » (taille ${size}, couleur ${color}).`,
  );
  const whatsappLink = `${WHATSAPP_URL}?text=${whatsappMessage}`;

  return (
    <div className="mx-auto max-w-7xl px-6 pb-16 pt-32 lg:px-10 lg:pt-36">
      {/* Fil d'Ariane */}
      <nav aria-label="Fil d'Ariane" className="mb-8 flex flex-wrap items-center gap-1 text-xs text-muted">
        <Link href="/" className="hover:text-cocoa">Accueil</Link>
        <ChevronRight size={13} />
        <Link href="/boutique" className="hover:text-cocoa">Boutique</Link>
        <ChevronRight size={13} />
        <span className="text-ink">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        {/* Galerie */}
        <div className="flex flex-col-reverse gap-4 sm:flex-row">
          {images.length > 1 && (
            <div className="flex gap-3 sm:flex-col">
              {images.map((src, i) => (
                <button
                  key={src + i}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  aria-label={`Voir la photo ${i + 1}`}
                  className={`h-20 w-16 shrink-0 overflow-hidden rounded-lg border-2 bg-sand transition sm:h-24 sm:w-20 ${
                    i === activeImage ? "border-cocoa" : "border-transparent"
                  }`}
                >
                  <div
                    className="h-full w-full bg-cover bg-center"
                    style={{ backgroundImage: `url('${src}')` }}
                  />
                </button>
              ))}
            </div>
          )}

          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-sand">
            <div
              className="h-full w-full bg-cover bg-center"
              style={{ backgroundImage: `url('${images[activeImage]}')` }}
            />
            {discount && (
              <span className="absolute left-4 top-4 rounded-full bg-cocoa px-3 py-1 text-xs text-white">
                -{discount}%
              </span>
            )}
          </div>
        </div>

        {/* Informations */}
        <div>
          <p className="text-xs tracking-[0.25em] text-gold">
            {product.collection.toUpperCase()}
          </p>
          <div className="mt-3 flex items-start justify-between gap-4">
            <h1 className="font-serif text-4xl leading-tight">{product.name}</h1>
            <FavoriteButton
              slug={product.slug}
              name={product.name}
              size={20}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line"
            />
          </div>

          {hasReviews && (
            <div className="mt-3 flex items-center gap-2 text-sm">
              <div className="flex gap-0.5 text-gold">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={15}
                    fill={i < Math.round(product.rating) ? "currentColor" : "none"}
                  />
                ))}
              </div>
              <span className="text-muted">
                {product.rating} ({product.reviewCount} avis)
              </span>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-baseline gap-3">
            <p className="font-serif text-3xl text-cocoa">
              {formatPrice(product.price)}
            </p>
            {product.oldPrice && (
              <p className="text-sm text-muted line-through">
                {formatPrice(product.oldPrice)}
              </p>
            )}
            {discount && (
              <span className="rounded-full border border-cocoa/40 px-2 py-0.5 text-xs text-cocoa">
                -{discount}%
              </span>
            )}
          </div>

          <p className="mt-5 text-sm leading-7 text-ink/80">
            {product.description}
          </p>

          {/* Taille */}
          <div className="mt-7">
            <p className="text-sm font-medium">
              Taille : <span className="font-normal text-muted">{size}</span>
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(s)}
                  aria-pressed={s === size}
                  className={`min-w-11 rounded-lg border px-4 py-2 text-sm transition ${
                    s === size
                      ? "border-cocoa bg-cocoa text-ivory"
                      : "border-line hover:border-cocoa"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Couleur */}
          <div className="mt-6">
            <p className="text-sm font-medium">
              Couleur : <span className="font-normal text-muted">{color}</span>
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
              {product.colors.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  aria-label={c}
                  aria-pressed={c === color}
                  className={`h-9 w-9 rounded-full border-2 p-0.5 transition ${
                    c === color ? "border-cocoa" : "border-transparent"
                  }`}
                >
                  <span
                    className="block h-full w-full rounded-full border border-black/10"
                    style={{ backgroundColor: colorHex[c] ?? "#ccc" }}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Quantité */}
          <div className="mt-6">
            <p className="text-sm font-medium">Quantité</p>
            <div className="mt-3 inline-flex items-center rounded-full border border-line">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Diminuer la quantité"
                className="flex h-11 w-11 items-center justify-center"
              >
                <Minus size={16} />
              </button>
              <span className="w-8 text-center text-sm">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                aria-label="Augmenter la quantité"
                className="flex h-11 w-11 items-center justify-center"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-8 flex flex-col gap-3">
            <button
              type="button"
              onClick={handleAddToCart}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-cocoa py-4 text-sm text-ivory transition hover:bg-cocoa-dark"
            >
              Ajouter au panier
            </button>
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-full border border-cocoa py-3.5 text-sm text-cocoa transition hover:bg-cocoa hover:text-ivory"
            >
              <FaWhatsapp size={18} /> Poser une question sur WhatsApp
            </a>
          </div>

          {message && (
            <p
              role="status"
              className="mt-4 rounded-xl border border-line bg-sand/30 px-4 py-3 text-sm text-ink/80"
            >
              {message.text}{" "}
              {message.showCartLink && (
                <Link
                  href="/panier"
                  className="font-medium text-cocoa underline underline-offset-4"
                >
                  Voir le panier
                </Link>
              )}
            </p>
          )}

          {/* Sections dépliables */}
          <div className="mt-8 border-t border-line">
            <details className="group border-b border-line py-4" open>
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium [&::-webkit-details-marker]:hidden">
                Description détaillée
                <ChevronDown size={18} className="transition group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-sm leading-7 text-ink/75">
                {product.description} Chaque pièce est réalisée à la main : de
                légères variations de motif font partie de son charme et
                garantissent son unicité. Entretien conseillé : lavage à la main
                à l&apos;eau froide, séchage à plat.
              </p>
            </details>

            <details className="group border-b border-line py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium [&::-webkit-details-marker]:hidden">
                Livraison et retours
                <ChevronDown size={18} className="transition group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-sm leading-7 text-ink/75">
                Livraison partout au Sénégal. Les délais et les frais sont
                confirmés lors de la commande. Paiement à la livraison. Les
                conditions de retour seront précisées par la boutique.
              </p>
            </details>

            {hasReviews && (
              <details className="group border-b border-line py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium [&::-webkit-details-marker]:hidden">
                  Avis clients ({product.reviewCount})
                  <ChevronDown size={18} className="transition group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm leading-7 text-ink/75">
                  Note moyenne : {product.rating}/5.
                </p>
              </details>
            )}
          </div>

          <p className="mt-6 text-xs leading-6 text-muted">
            Les photos sont données à titre indicatif : le rendu peut varier
            légèrement d&apos;une pièce à l&apos;autre, car chaque création est
            faite à la main.
          </p>
        </div>
      </div>
    </div>
  );
}