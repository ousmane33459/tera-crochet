import Link from "next/link";
import FavoriteButton from "@/components/products/FavoriteButton";
import { getDiscount, type Product } from "@/data/products";
import { formatPrice } from "@/utils/format";

export default function ProductCard({ product }: { product: Product }) {
  const discount = getDiscount(product);

  return (
    <article className="group relative">
      <Link href={`/produit/${product.slug}`} className="block">
        <div className="product-image">
          <div
            className="image-fill"
            style={{ backgroundImage: `url('${product.image}')` }}
          />
          {discount && (
            <span className="absolute left-4 top-4 rounded-full bg-cocoa px-3 py-1 text-[11px] text-white">
              -{discount}%
            </span>
          )}
        </div>

        <div className="mt-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-muted">{product.collection}</p>
            <h3 className="mt-1 font-serif text-xl">{product.name}</h3>
          </div>
          <div className="text-right">
            <p className="whitespace-nowrap text-sm font-medium text-cocoa">
              {formatPrice(product.price)}
            </p>
            {product.oldPrice && (
              <p className="whitespace-nowrap text-xs text-muted line-through">
                {formatPrice(product.oldPrice)}
              </p>
            )}
          </div>
        </div>
      </Link>

      <FavoriteButton
        slug={product.slug}
        name={product.name}
        className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-ivory"
      />

      <Link
        href={`/produit/${product.slug}`}
        className="mt-4 block w-full rounded-full border border-cocoa/40 py-3 text-center text-xs tracking-[0.15em] transition hover:bg-cocoa hover:text-white"
      >
        DÉCOUVRIR LA PIÈCE
      </Link>
    </article>
  );
}