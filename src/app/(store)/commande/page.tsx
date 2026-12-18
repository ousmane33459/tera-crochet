import type { Metadata } from "next";
import CheckoutView from "@/components/checkout/CheckoutView";

export const metadata: Metadata = {
  title: "Finaliser ma commande — TERA CROCHET",
  robots: { index: false },
};

export default function CommandePage() {
  return <CheckoutView />;
}