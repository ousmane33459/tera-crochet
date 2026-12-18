import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { CatalogProvider } from "@/components/catalog/CatalogProvider";
import { getProducts } from "@/lib/products";

// Le catalogue est relu au plus toutes les 60 secondes : un produit ajouté ou
// un prix modifié apparaît vite partout (panier, commande, favoris compris).
export const revalidate = 60;

export default async function StoreLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const products = await getProducts();

  return (
    <CatalogProvider products={products}>
      <div className="min-h-screen bg-ivory text-ink">
        <Header />
        <main>{children}</main>
        <Footer />
      </div>
    </CatalogProvider>
  );
}