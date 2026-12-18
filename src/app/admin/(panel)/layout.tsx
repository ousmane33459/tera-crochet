import Link from "next/link";
import { LayoutDashboard, LogOut, Package, ShoppingBag } from "lucide-react";
import { logout } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin";

const navItems = [
  { label: "Tableau de bord", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Commandes", href: "/admin/commandes", icon: ShoppingBag },
  { label: "Produits", href: "/admin/produits", icon: Package },
];

export default async function PanelLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { email } = await requireAdmin();

  return (
    <div className="min-h-screen bg-[#F4F1EC] text-ink lg:flex">
      <aside className="bg-[#1B2336] text-white lg:flex lg:w-64 lg:shrink-0 lg:flex-col">
        <div className="px-5 py-5 lg:py-8">
          <Link href="/admin/dashboard" className="block">
            <span className="font-serif text-xl tracking-widest">
              TERA CROCHET
            </span>
            <span className="mt-1 block text-[10px] tracking-[0.25em] text-sand">
              ADMINISTRATION
            </span>
          </Link>
        </div>

        <nav className="flex gap-1 px-3 pb-3 lg:flex-1 lg:flex-col lg:pb-0">
          {navItems.map(({ label, href, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white/85 transition hover:bg-white/10"
            >
              <Icon size={17} strokeWidth={1.6} />
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center justify-between gap-3 border-t border-white/10 px-5 py-4 text-xs lg:block">
          {email && <p className="truncate text-white/60">{email}</p>}
          <form action={logout} className="lg:mt-3">
            <button
              type="submit"
              className="inline-flex items-center gap-2 text-white/85 transition hover:text-white"
            >
              <LogOut size={15} strokeWidth={1.6} /> Se déconnecter
            </button>
          </form>
        </div>
      </aside>

      <div className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10">{children}</div>
    </div>
  );
}