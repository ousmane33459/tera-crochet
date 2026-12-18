"use client";

import Link from "next/link";
import { startTransition, useActionState, useState } from "react";
import {
  createProduct,
  updateProduct,
} from "@/app/admin/(panel)/produits/actions";
import ProductImages from "@/components/admin/ProductImages";
import {
  categoryLabels,
  colorHex,
  SIZE_OPTIONS,
  type Category,
} from "@/data/products";
import {
  COLOR_OPTIONS,
  type ProductFormState,
  type ProductFormValues,
} from "@/lib/validations/product";

const inputClass =
  "w-full rounded-xl border border-line bg-ivory px-4 py-3 text-sm outline-none transition focus:border-cocoa aria-[invalid=true]:border-red-700";

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium">
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
      {error && (
        <p role="alert" className="mt-1.5 text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

export default function ProductForm({
  product,
}: {
  product?: ProductFormValues;
}) {
  const isEdit = Boolean(product);
  const [state, formAction, pending] = useActionState<ProductFormState, FormData>(
    isEdit ? updateProduct : createProduct,
    {},
  );
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const errors = state.fieldErrors ?? {};

  // On n'utilise pas <form action> pour que les champs ne soient pas
  // réinitialisés quand le serveur renvoie une erreur de validation.
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => formAction(data));
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="max-w-3xl space-y-10">
      {product && (
        <>
          <input type="hidden" name="id" value={product.id} />
          <input type="hidden" name="slug" value={product.slug} />
        </>
      )}
      <input type="hidden" name="images" value={JSON.stringify(images)} />

      {/* Informations */}
      <section className="space-y-5 rounded-2xl border border-line bg-white p-6">
        <h2 className="font-serif text-xl">Informations</h2>

        <Field id="name" label="Nom du produit" error={errors.name}>
          <input
            id="name"
            name="name"
            type="text"
            defaultValue={product?.name}
            aria-invalid={Boolean(errors.name)}
            className={inputClass}
            placeholder="Ex. Robe Crochet Africa"
          />
        </Field>

        {isEdit ? (
          <div>
            <p className="mb-2 text-sm font-medium">Adresse de la page</p>
            <p className="rounded-xl border border-line bg-sand/20 px-4 py-3 text-sm text-muted">
              /produit/{product?.slug}
            </p>
            <p className="mt-1.5 text-xs text-muted">
              Cette adresse ne change pas, pour que les liens déjà partagés
              restent valides.
            </p>
          </div>
        ) : (
          <Field
            id="slug"
            label="Adresse de la page (facultatif)"
            hint="Laissez vide : elle sera créée automatiquement à partir du nom."
            error={errors.slug}
          >
            <input
              id="slug"
              name="slug"
              type="text"
              aria-invalid={Boolean(errors.slug)}
              className={inputClass}
              placeholder="robe-crochet-africa"
            />
          </Field>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="category" label="Catégorie" error={errors.category}>
            <select
              id="category"
              name="category"
              defaultValue={product?.category ?? "femme"}
              aria-invalid={Boolean(errors.category)}
              className={inputClass}
            >
              {(Object.keys(categoryLabels) as Category[]).map((c) => (
                <option key={c} value={c}>
                  {categoryLabels[c]}
                </option>
              ))}
            </select>
          </Field>

          <Field id="collection" label="Collection" error={errors.collection}>
            <input
              id="collection"
              name="collection"
              type="text"
              defaultValue={product?.collection}
              aria-invalid={Boolean(errors.collection)}
              className={inputClass}
              placeholder="Ex. Collection signature"
            />
          </Field>
        </div>

        <Field id="description" label="Description" error={errors.description}>
          <textarea
            id="description"
            name="description"
            rows={5}
            defaultValue={product?.description}
            aria-invalid={Boolean(errors.description)}
            className={inputClass}
          />
        </Field>
      </section>

      {/* Photos */}
      <section className="space-y-5 rounded-2xl border border-line bg-white p-6">
        <h2 className="font-serif text-xl">Photos</h2>
        <ProductImages
          images={images}
          onChange={setImages}
          error={errors.images}
        />
      </section>

      {/* Prix et stock */}
      <section className="space-y-5 rounded-2xl border border-line bg-white p-6">
        <h2 className="font-serif text-xl">Prix et stock</h2>

        <div className="grid gap-5 sm:grid-cols-3">
          <Field id="price" label="Prix (FCFA)" error={errors.price}>
            <input
              id="price"
              name="price"
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              defaultValue={product?.price}
              aria-invalid={Boolean(errors.price)}
              className={inputClass}
            />
          </Field>

          <Field
            id="oldPrice"
            label="Ancien prix (FCFA)"
            hint="Pour afficher une promotion."
            error={errors.oldPrice}
          >
            <input
              id="oldPrice"
              name="oldPrice"
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              defaultValue={product?.oldPrice ?? ""}
              aria-invalid={Boolean(errors.oldPrice)}
              className={inputClass}
            />
          </Field>

          <Field
            id="stock"
            label="Stock"
            hint="Vide = stock non suivi."
            error={errors.stock}
          >
            <input
              id="stock"
              name="stock"
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              defaultValue={product?.stock ?? ""}
              aria-invalid={Boolean(errors.stock)}
              className={inputClass}
            />
          </Field>
        </div>
      </section>

      {/* Variantes */}
      <section className="space-y-6 rounded-2xl border border-line bg-white p-6">
        <h2 className="font-serif text-xl">Tailles et couleurs</h2>

        <fieldset>
          <legend className="mb-3 text-sm font-medium">Tailles disponibles</legend>
          <div className="flex flex-wrap gap-3">
            {SIZE_OPTIONS.map((size) => (
              <label
                key={size}
                className="flex cursor-pointer items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm"
              >
                <input
                  type="checkbox"
                  name="sizes"
                  value={size}
                  defaultChecked={product?.sizes.includes(size)}
                  className="accent-[#754323]"
                />
                {size}
              </label>
            ))}
          </div>
          {errors.sizes && (
            <p role="alert" className="mt-2 text-xs text-red-700">
              {errors.sizes}
            </p>
          )}
        </fieldset>

        <fieldset>
          <legend className="mb-3 text-sm font-medium">Couleurs disponibles</legend>
          <div className="flex flex-wrap gap-3">
            {COLOR_OPTIONS.map((color) => (
              <label
                key={color}
                className="flex cursor-pointer items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm"
              >
                <input
                  type="checkbox"
                  name="colors"
                  value={color}
                  defaultChecked={product?.colors.includes(color)}
                  className="accent-[#754323]"
                />
                <span
                  className="h-4 w-4 rounded-full border border-black/15"
                  style={{ backgroundColor: colorHex[color] }}
                  aria-hidden="true"
                />
                {color}
              </label>
            ))}
          </div>
          {errors.colors && (
            <p role="alert" className="mt-2 text-xs text-red-700">
              {errors.colors}
            </p>
          )}
        </fieldset>
      </section>

      {/* Visibilité */}
      <section className="space-y-4 rounded-2xl border border-line bg-white p-6">
        <h2 className="font-serif text-xl">Visibilité</h2>

        <label className="flex cursor-pointer items-start gap-3 text-sm">
          <input
            type="checkbox"
            name="isActive"
            defaultChecked={product ? product.isActive : true}
            className="mt-0.5 accent-[#754323]"
          />
          <span>
            <span className="font-medium">Visible dans la boutique</span>
            <span className="block text-xs text-muted">
              Décochez pour masquer le produit sans le supprimer.
            </span>
          </span>
        </label>

        <label className="flex cursor-pointer items-start gap-3 text-sm">
          <input
            type="checkbox"
            name="isFeatured"
            defaultChecked={product?.isFeatured}
            className="mt-0.5 accent-[#754323]"
          />
          <span>
            <span className="font-medium">Mettre en avant sur l&apos;accueil</span>
            <span className="block text-xs text-muted">
              Affiché dans « Nos pièces coups de cœur » (3 pièces maximum).
            </span>
          </span>
        </label>
      </section>

      {state.error && (
        <p
          role="alert"
          className="rounded-xl border border-red-700/30 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {state.error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-cocoa px-8 py-3.5 text-sm text-ivory transition hover:bg-cocoa-dark disabled:opacity-60"
        >
          {pending
            ? "Enregistrement…"
            : isEdit
              ? "Enregistrer les modifications"
              : "Créer le produit"}
        </button>
        <Link
          href="/admin/produits"
          className="text-sm text-muted underline underline-offset-4 hover:text-cocoa"
        >
          Annuler
        </Link>
      </div>
    </form>
  );
}