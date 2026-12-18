"use client";

import { createContext, useContext } from "react";
import type { Product } from "@/data/products";

const CatalogContext = createContext<Product[]>([]);

export function CatalogProvider({
  products,
  children,
}: {
  products: Product[];
  children: React.ReactNode;
}) {
  return (
    <CatalogContext.Provider value={products}>
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog(): Product[] {
  return useContext(CatalogContext);
}