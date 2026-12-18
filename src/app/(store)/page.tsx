import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  Gem,
  Headphones,
  Star,
  Truck,
  Wallet,
} from "lucide-react";
import HeroSlider from "@/components/home/HeroSlider";
import ProductCard from "@/components/products/ProductCard";
import { reviews } from "@/data/reviews";
import { getFeaturedProducts } from "@/lib/products";

// L'accueil est régénéré au plus toutes les 60 secondes
export const revalidate = 60;

// À remettre « Paiement sécurisé — Wave, Orange Money » quand le paiement en ligne sera actif (Phase 7)
const guarantees = [
  { icon: Gem, title: "Qualité Premium", text: "Fait main avec amour" },
  { icon: Truck, title: "Livraison partout", text: "au Sénégal" },
  { icon: Wallet, title: "Paiement à la livraison", text: "Payez à la réception" },
  { icon: Headphones, title: "Assistance 7j/7", text: "Toujours à votre écoute" },
];

const collections = [
  {
    name: "Robes en crochet",
    description: "Des créations uniques pour sublimer votre élégance.",
    image: "/images/collection-robes.jpg",
    href: "/boutique?categorie=femme",
  },
  {
    name: "Sacs artisanaux",
    description: "L'accessoire qui raconte une histoire.",
    image: "/images/collection-sacs.jpg",
    href: "/boutique?categorie=accessoires",
  },
  {
    name: "Ensembles & accessoires",
    description: "L'art du détail, travaillé à la main.",
    image: "/images/collection-ensembles.jpg",
    href: "/boutique",
  },
];

export default async function Home() {
  const featured = await getFeaturedProducts(3);

  return (
    <>
      <HeroSlider />

      {/* Garanties */}
      <section className="border-b border-line bg-ivory">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-6 py-7 lg:grid-cols-4 lg:px-12">
          {guarantees.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-center gap-3">
              <Icon size={30} strokeWidth={1.4} className="shrink-0 text-gold" />
              <div>
                <p className="text-sm font-medium">{title}</p>
                <p className="text-xs text-muted">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Collections */}
      <section id="collections" className="section-container">
        <div className="section-heading">
          <span className="eyebrow">EXPLOREZ NOTRE UNIVERS</span>
          <h2 className="section-title">Nos collections</h2>
          <p className="section-description">
            Des pièces pensées pour révéler votre personnalité.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {collections.map((collection, index) => (
            <Link href={collection.href} key={collection.name} className="group">
              <div className="collection-image">
                <div
                  className="image-fill"
                  style={{ backgroundImage: `url('${collection.image}')` }}
                />
                <span className="absolute bottom-5 right-5 flex h-11 w-11 items-center justify-center rounded-full bg-ivory text-cocoa transition group-hover:bg-cocoa group-hover:text-white">
                  <ArrowUpRight size={20} />
                </span>
              </div>
              <div className="mt-5">
                <span className="text-xs tracking-widest text-gold">
                  COLLECTION 0{index + 1}
                </span>
                <h3 className="mt-2 font-serif text-2xl">{collection.name}</h3>
                <p className="mt-2 text-sm text-muted">
                  {collection.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Produits */}
      <section className="bg-sand/30 px-6 py-20 lg:px-10 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-5">
            <div>
              <span className="eyebrow">SÉLECTION TERA CROCHET</span>
              <h2 className="section-title">Nos pièces coups de cœur</h2>
              <p className="section-description">
                Découvrez des créations qui ne ressemblent qu&apos;à vous.
              </p>
            </div>
            <Link
              href="/boutique"
              className="text-sm font-medium text-cocoa underline underline-offset-8"
            >
              Toute la boutique <ChevronRight className="inline" size={16} />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* À propos */}
      <section id="apropos" className="grid md:grid-cols-2">
        <div className="story-image min-h-[420px]" />
        <div className="flex flex-col justify-center bg-cocoa px-8 py-20 text-ivory sm:px-14 lg:px-20">
          <span className="text-xs tracking-[0.3em] text-sand">
            NOTRE PHILOSOPHIE
          </span>
          <h2 className="mt-6 font-serif text-4xl leading-tight sm:text-5xl">
            Bien plus qu&apos;un vêtement, une histoire à porter.
          </h2>
          <p className="mt-7 text-sm leading-8 text-white/80">
            Chez TERA CROCHET, chaque création est une rencontre entre le
            geste artisanal, la créativité et l&apos;héritage africain. Nous
            croyons en la beauté des pièces faites avec patience, passion et
            authenticité.
          </p>
          <Link
            href="/boutique"
            className="mt-9 inline-flex items-center gap-3 text-sm text-sand"
          >
            Découvrir notre univers <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      {/* Avis (uniquement s'il y a de vrais avis dans src/data/reviews.ts) */}
      {reviews.length > 0 && (
        <section id="avis" className="section-container">
          <div className="section-heading">
            <span className="eyebrow">ILS NOUS FONT CONFIANCE</span>
            <h2 className="section-title">Avis de nos clients</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {reviews.map((review) => (
              <article
                key={review.name + review.text}
                className="rounded-2xl border border-line bg-white/50 p-7"
              >
                <div className="flex gap-1 text-gold">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={16} fill="currentColor" />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-7 text-ink/80">
                  {review.text}
                </p>
                <p className="mt-5 font-serif text-lg">{review.name}</p>
              </article>
            ))}
          </div>
        </section>
      )}
    </>
  );
}