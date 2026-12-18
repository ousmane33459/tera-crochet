import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ProductForm from "@/components/admin/ProductForm";
import { requireAdmin } from "@/lib/admin";

export const metadata: Metadata = {
  title: "Nouveau produit — Administration",
};

export default async function NewProductPage() {
  await requireAdmin();

  return (
    <div>
      <Link
        href="/admin/produits"
        className="mb-5 inline-flex items-center gap-2 text-sm text-muted hover:text-cocoa"
      >
        <ArrowLeft size={15} /> Retour aux produits
      </Link>

      <h1 className="mb-8 font-serif text-3xl">Nouveau produit</h1>

      <ProductForm />
    </div>
  );
}