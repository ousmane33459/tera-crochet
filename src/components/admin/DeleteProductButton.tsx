"use client";

import { Trash2 } from "lucide-react";
import { deleteProduct } from "@/app/admin/(panel)/produits/actions";

export default function DeleteProductButton({
  id,
  name,
}: {
  id: string;
  name: string;
}) {
  return (
    <form
      action={deleteProduct}
      onSubmit={(event) => {
        if (
          !window.confirm(
            `Supprimer définitivement « ${name} » ? Cette action est irréversible.`,
          )
        ) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        className="inline-flex items-center gap-2 text-sm text-red-700 underline-offset-4 hover:underline"
      >
        <Trash2 size={15} /> Supprimer ce produit
      </button>
    </form>
  );
}