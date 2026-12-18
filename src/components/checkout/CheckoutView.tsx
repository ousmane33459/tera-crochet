"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ShoppingBag,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import { clearCart, useCart } from "@/lib/cart";
import { WHATSAPP_URL } from "@/lib/constants";
import {
  CITIES,
  PAYMENT_OPTIONS,
  validateCustomer,
  type CustomerErrors,
  type CustomerInfo,
  type PaymentMethod,
} from "@/lib/validations/order";
import { formatPrice } from "@/utils/format";

type ConfirmedOrder = {
  reference: string;
  phone: string;
  subtotal: number;
  delivery: number;
  total: number;
  paymentMethod: PaymentMethod;
  customer: CustomerInfo;
  lines: {
    name: string;
    size: string;
    color: string;
    quantity: number;
    lineTotal: number;
  }[];
};

const emptyCustomer: CustomerInfo = {
  fullName: "",
  phone: "",
  city: "",
  address: "",
  notes: "",
};

const inputClass =
  "w-full rounded-xl border border-line bg-ivory px-4 py-3 text-sm outline-none transition focus:border-cocoa aria-[invalid=true]:border-red-700";

function Field({
  id,
  label,
  error,
  optional,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium">
        {label}
        {optional && (
          <span className="ml-1 font-normal text-muted">(facultatif)</span>
        )}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

function buildWhatsAppLink(order: ConfirmedOrder): string {
  const paymentLabel =
    PAYMENT_OPTIONS.find((o) => o.value === order.paymentMethod)?.label ??
    order.paymentMethod;

  const lines = order.lines
    .map(
      (l) =>
        `- ${l.name} (taille ${l.size}, ${l.color}) ×${l.quantity} : ${formatPrice(l.lineTotal)}`,
    )
    .join("\n");

  const message = [
    `Bonjour TERA CROCHET, je souhaite valider ma commande ${order.reference} :`,
    "",
    lines,
    "",
    `Sous-total : ${formatPrice(order.subtotal)}`,
    `Livraison : ${formatPrice(order.delivery)}`,
    `Total : ${formatPrice(order.total)}`,
    `Paiement : ${paymentLabel}`,
    "",
    `Nom : ${order.customer.fullName}`,
    `Téléphone : +221 ${order.phone}`,
    `Ville : ${order.customer.city}`,
    `Adresse : ${order.customer.address}`,
    order.customer.notes ? `Notes : ${order.customer.notes}` : "",
  ]
    .filter((line, index, all) => line !== "" || all[index - 1] !== "")
    .join("\n");

  return `${WHATSAPP_URL}?text=${encodeURIComponent(message)}`;
}

export default function CheckoutView() {
  const { items, count, subtotal, delivery, total, hydrated } = useCart();

  const [customer, setCustomer] = useState<CustomerInfo>(emptyCustomer);
  const [errors, setErrors] = useState<CustomerErrors>({});
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [order, setOrder] = useState<ConfirmedOrder | null>(null);

  const update =
    (field: keyof CustomerInfo) =>
    (
      event: React.ChangeEvent<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >,
    ) => {
      const value = event.target.value;
      setCustomer((c) => ({ ...c, [field]: value }));
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const trimmed: CustomerInfo = {
      fullName: customer.fullName.trim(),
      phone: customer.phone.trim(),
      city: customer.city,
      address: customer.address.trim(),
      notes: customer.notes.trim(),
    };

    const found = validateCustomer(trimmed);
    setErrors(found);

    const firstInvalid = Object.keys(found)[0];
    if (firstInvalid) {
      document.getElementById(`field-${firstInvalid}`)?.focus();
      return;
    }

    setSubmitting(true);
    setServerError(null);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: trimmed,
          paymentMethod,
          expectedTotal: total,
          lines: items.map(({ slug, size, color, quantity }) => ({
            slug,
            size,
            color,
            quantity,
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.errors) setErrors(data.errors as CustomerErrors);
        setServerError(data.error ?? "Impossible de valider la commande.");
        return;
      }

      setOrder({
        reference: data.reference,
        phone: data.phone,
        subtotal: data.subtotal,
        delivery: data.delivery,
        total: data.total,
        paymentMethod,
        customer: trimmed,
        lines: data.lines,
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setServerError(
        "Connexion impossible. Vérifiez votre réseau et réessayez.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  // --- Écran de confirmation ---
  if (order) {
    return (
      <div className="mx-auto max-w-2xl px-6 pb-24 pt-32 lg:pt-40">
        <div className="text-center">
          <CheckCircle2 size={48} strokeWidth={1.3} className="mx-auto text-gold" />
          <h1 className="mt-5 font-serif text-4xl">Votre commande est prête</h1>
          <p className="mt-3 text-sm leading-7 text-muted">
            Référence :{" "}
            <span className="font-medium text-ink">{order.reference}</span>
            <br />
            Dernière étape : envoyez-la à la boutique sur WhatsApp pour qu&apos;elle
            soit confirmée.
          </p>

          <a
            href={buildWhatsAppLink(order)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => clearCart()}
            className="mt-8 inline-flex items-center justify-center gap-3 rounded-full bg-[#25D366] px-8 py-4 text-sm font-medium text-white transition hover:brightness-95"
          >
            <FaWhatsapp size={20} /> Envoyer ma commande sur WhatsApp
          </a>
          <p className="mt-3 text-xs text-muted">
            Votre panier sera vidé après l&apos;envoi. Notez bien votre
            référence.
          </p>
        </div>

        <div className="mt-10 rounded-2xl border border-line bg-white/40 p-6">
          <h2 className="font-serif text-xl">Récapitulatif</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {order.lines.map((line) => (
              <li
                key={`${line.name}-${line.size}-${line.color}`}
                className="flex justify-between gap-4"
              >
                <span>
                  {line.name}{" "}
                  <span className="text-muted">
                    · {line.size} · {line.color} · ×{line.quantity}
                  </span>
                </span>
                <span className="whitespace-nowrap">
                  {formatPrice(line.lineTotal)}
                </span>
              </li>
            ))}
          </ul>
          <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Sous-total</dt>
              <dd>{formatPrice(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Livraison</dt>
              <dd>{formatPrice(order.delivery)}</dd>
            </div>
            <div className="flex justify-between font-serif text-lg text-cocoa">
              <dt>Total</dt>
              <dd>{formatPrice(order.total)}</dd>
            </div>
          </dl>
          <div className="mt-5 border-t border-line pt-4 text-sm text-muted">
            <p>
              {order.customer.fullName} · +221 {order.phone}
            </p>
            <p>
              {order.customer.address}, {order.customer.city}
            </p>
          </div>
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/boutique"
            className="text-sm text-cocoa underline underline-offset-8"
          >
            Retour à la boutique
          </Link>
        </div>
      </div>
    );
  }

  // --- Chargement ---
  if (!hydrated) {
    return <div className="min-h-[60vh]" aria-hidden="true" />;
  }

  // --- Panier vide ---
  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-6 pb-24 pt-40 text-center">
        <ShoppingBag size={44} strokeWidth={1.2} className="mx-auto text-gold" />
        <h1 className="mt-6 font-serif text-4xl">Votre panier est vide</h1>
        <p className="mt-3 text-sm text-muted">
          Ajoutez une pièce à votre panier avant de passer commande.
        </p>
        <Link href="/boutique" className="primary-button mt-8">
          Découvrir la boutique <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  // --- Formulaire ---
  return (
    <div className="mx-auto max-w-6xl px-6 pb-24 pt-32 lg:px-10 lg:pt-40">
      <Link
        href="/panier"
        className="mb-6 inline-flex items-center gap-2 text-sm text-muted hover:text-cocoa"
      >
        <ArrowLeft size={15} /> Retour au panier
      </Link>
      <h1 className="mb-10 font-serif text-4xl">Finaliser ma commande</h1>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="grid gap-10 lg:grid-cols-[1fr_380px]"
      >
        <div className="space-y-10">
          {/* Coordonnées */}
          <section>
            <h2 className="mb-5 font-serif text-2xl">Vos coordonnées</h2>
            <div className="space-y-5">
              <Field id="field-fullName" label="Nom complet" error={errors.fullName}>
                <input
                  id="field-fullName"
                  type="text"
                  autoComplete="name"
                  value={customer.fullName}
                  onChange={update("fullName")}
                  aria-invalid={Boolean(errors.fullName)}
                  aria-describedby={errors.fullName ? "field-fullName-error" : undefined}
                  className={inputClass}
                  placeholder="Ex. Aminata Diop"
                />
              </Field>

              <Field id="field-phone" label="Téléphone" error={errors.phone}>
                <input
                  id="field-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={customer.phone}
                  onChange={update("phone")}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? "field-phone-error" : undefined}
                  className={inputClass}
                  placeholder="77 123 45 67"
                />
              </Field>
            </div>
          </section>

          {/* Livraison */}
          <section>
            <h2 className="mb-5 font-serif text-2xl">Adresse de livraison</h2>
            <div className="space-y-5">
              <Field id="field-city" label="Ville" error={errors.city}>
                <select
                  id="field-city"
                  value={customer.city}
                  onChange={update("city")}
                  aria-invalid={Boolean(errors.city)}
                  aria-describedby={errors.city ? "field-city-error" : undefined}
                  className={inputClass}
                >
                  <option value="">Choisir une ville</option>
                  {CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </Field>

              <Field
                id="field-address"
                label="Quartier et adresse"
                error={errors.address}
              >
                <input
                  id="field-address"
                  type="text"
                  autoComplete="street-address"
                  value={customer.address}
                  onChange={update("address")}
                  aria-invalid={Boolean(errors.address)}
                  aria-describedby={errors.address ? "field-address-error" : undefined}
                  className={inputClass}
                  placeholder="Ex. Sacré-Cœur 3, villa 12, près de la pharmacie"
                />
              </Field>

              <Field
                id="field-notes"
                label="Précisions pour la livraison"
                error={errors.notes}
                optional
              >
                <textarea
                  id="field-notes"
                  rows={3}
                  value={customer.notes}
                  onChange={update("notes")}
                  aria-invalid={Boolean(errors.notes)}
                  aria-describedby={errors.notes ? "field-notes-error" : undefined}
                  className={inputClass}
                  placeholder="Repère, horaire souhaité, message…"
                />
              </Field>
            </div>
          </section>

          {/* Paiement */}
          <section>
            <h2 className="mb-5 font-serif text-2xl">Mode de paiement</h2>
            <div className="space-y-3" role="radiogroup" aria-label="Mode de paiement">
              {PAYMENT_OPTIONS.map((option) => {
                const selected = paymentMethod === option.value;
                return (
                  <label
                    key={option.value}
                    className={`flex items-start gap-4 rounded-xl border p-4 transition ${
                      option.enabled
                        ? selected
                          ? "cursor-pointer border-cocoa bg-sand/30"
                          : "cursor-pointer border-line hover:border-cocoa/60"
                        : "cursor-not-allowed border-line opacity-55"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={option.value}
                      checked={selected}
                      disabled={!option.enabled}
                      onChange={() => setPaymentMethod(option.value)}
                      className="mt-1 accent-[#754323]"
                    />
                    <span>
                      <span className="block text-sm font-medium">
                        {option.label}
                      </span>
                      <span className="mt-0.5 block text-xs text-muted">
                        {option.description}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          </section>
        </div>

        {/* Récapitulatif */}
        <aside className="h-fit rounded-2xl border border-line bg-white/40 p-6 lg:sticky lg:top-32">
          <h2 className="font-serif text-2xl">
            Récapitulatif{" "}
            <span className="text-sm text-muted">
              ({count} article{count > 1 ? "s" : ""})
            </span>
          </h2>

          <ul className="mt-5 space-y-4">
            {items.map((item) => (
              <li
                key={`${item.slug}-${item.size}-${item.color}`}
                className="flex gap-3"
              >
                <div
                  className="h-16 w-14 shrink-0 rounded-lg bg-sand bg-cover bg-center"
                  style={{ backgroundImage: `url('${item.product.image}')` }}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-serif leading-snug">{item.product.name}</p>
                  <p className="text-xs text-muted">
                    {item.size} · {item.color} · ×{item.quantity}
                  </p>
                </div>
                <p className="whitespace-nowrap text-sm">
                  {formatPrice(item.lineTotal)}
                </p>
              </li>
            ))}
          </ul>

          <dl className="mt-6 space-y-3 border-t border-line pt-5 text-sm">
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

          {serverError && (
            <p
              role="alert"
              className="mt-5 rounded-xl border border-red-700/30 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              {serverError}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="primary-button mt-6 w-full justify-center disabled:opacity-60"
          >
            {submitting ? "Validation en cours…" : "Valider ma commande"}
            {!submitting && <ArrowRight size={16} />}
          </button>

          <p className="mt-4 text-xs leading-5 text-muted">
            En validant, vous recevrez un récapitulatif à envoyer à la boutique
            sur WhatsApp pour confirmer votre commande.
          </p>
        </aside>
      </form>
    </div>
  );
}