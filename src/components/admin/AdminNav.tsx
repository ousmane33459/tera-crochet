"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Package, ShoppingBag } from "lucide-react";

const items = [
  { label: "Tableau de bord", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Commandes", href: "/admin/commandes", icon: ShoppingBag },
  { label: "Produits", href: "/admin/produits", icon: Package },
];

export default function AdminNav({ variant }: { variant: "sidebar" | "tabs" }) {
  const pathname = usePathname();
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  if (variant === "sidebar") {
    return (
      <nav className="flex flex-col gap-1 px-3">
        {items.map(({ label, href, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={isActive(href) ? "page" : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
              isActive(href)
                ? "bg-white/15 text-white"
                : "text-white/75 hover:bg-white/10"
            }`}
          >
            <Icon size={17} strokeWidth={1.6} />
            {label}
          </Link>
        ))}
      </nav>
    );
  }

  // Onglets du haut (téléphone)
  return (
    <nav className="grid grid-cols-3 divide-x divide-white/15 px-2">
      {items.map(({ label, href, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={isActive(href) ? "page" : undefined}
          className={`flex items-center justify-center gap-2 border-b-[3px] px-1.5 py-3 text-[13px] leading-tight transition ${
            isActive(href)
              ? "border-gold text-white"
              : "border-transparent text-white/70 active:bg-white/10"
          }`}
        >
          <Icon size={20} strokeWidth={isActive(href) ? 2 : 1.6} className="shrink-0" />
          <span className="text-left">{label}</span>
        </Link>
      ))}
    </nav>
  );
}