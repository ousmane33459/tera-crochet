import type { Metadata } from "next";
import CartView from "@/components/cart/CartView";

export const metadata: Metadata = {
  title: "Mon panier — TERA CROCHET",
};

export default function PanierPage() {
  return <CartView />;
}