"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import { categoryLabels, type Category } from "@/data/products";
import { reviews } from "@/data/reviews";
import { useCart } from "@/lib/cart";
import { useFavorites } from "@/lib/favorites";

const shopMenu = [
  { label: "Tout voir", href: "/boutique" },
  ...(Object.keys(categoryLabels) as Category[]).map((c) => ({
    label: categoryLabels[c],
    href: `/boutique?categorie=${c}`,
  })),
];

const otherLinks = [
  { label: "À propos", href: "/#apropos" },
  ...(reviews.length > 0 ? [{ label: "Avis", href: "/#avis" }] : []),
  { label: "Contact", href: "/#contact" },
];

export default function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { count } = useCart();
  const { count: favoritesCount } = useFavorites();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const solid = !isHome || scrolled || menuOpen;
  const linkClass = (active: boolean) =>
    active ? "nav-link nav-link-active" : "nav-link";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        solid
          ? "border-b border-line bg-ivory/95 backdrop-blur"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 lg:px-12">
        <div className="flex items-center gap-4">
          <button
            className="lg:hidden"
            aria-label="Ouvrir le menu"
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
          <Link href="/" aria-label="TERA CROCHET - Accueil">
            <Image
              src="/logo/logo.png"
              alt="TERA CROCHET"
              width={220}
              height={110}
              priority
              className="h-16 w-auto lg:h-20"
            />
          </Link>
        </div>

        <nav className="hidden items-center gap-1 lg:flex">
          <Link href="/" className={linkClass(isHome)}>
            Accueil
          </Link>

          <div className="group relative">
            <Link
              href="/boutique"
              className={`${linkClass(pathname.startsWith("/boutique"))} gap-1`}
            >
              Boutique <ChevronDown size={14} />
            </Link>
            <div className="invisible absolute left-0 top-full min-w-44 rounded-xl border border-line bg-ivory p-2 opacity-0 shadow-lg transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
              {shopMenu.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="block rounded-lg px-4 py-2 text-sm hover:bg-sand/50"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {otherLinks.map((link) => (
            <Link key={link.label} href={link.href} className="nav-link">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-5">
          <Link
            href="/boutique"
            aria-label="Rechercher"
            className="hidden sm:block"
          >
            <Search size={21} strokeWidth={1.6} />
          </Link>
          <Link
            href="/favoris"
            aria-label={`Mes favoris (${favoritesCount})`}
            className="relative hidden sm:block"
          >
            <Heart size={21} strokeWidth={1.6} />
            {favoritesCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-cocoa px-1 text-[9px] text-white">
                {favoritesCount}
              </span>
            )}
          </Link>
          <Link
            href="/panier"
            aria-label={`Mon panier (${count} article${count > 1 ? "s" : ""})`}
            className="relative"
          >
            <ShoppingBag size={22} strokeWidth={1.6} />
            {count > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-cocoa px-1 text-[9px] text-white">
                {count}
              </span>
            )}
          </Link>
        </div>
      </div>

      {menuOpen && (
        <nav className="border-t border-line bg-ivory px-5 py-4 lg:hidden">
          <div className="flex flex-col gap-1 text-sm">
            {[
              { label: "Accueil", href: "/" },
              { label: "Boutique", href: "/boutique" },
              { label: "Mes favoris", href: "/favoris" },
              ...otherLinks,
            ].map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-3 py-3 hover:bg-sand/50"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}