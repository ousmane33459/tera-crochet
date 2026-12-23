import Link from "next/link";
import { LogOut } from "lucide-react";
import { logout } from "@/app/admin/actions";
import AdminNav from "@/components/admin/AdminNav";
import UserMenu from "@/components/admin/UserMenu";
import YarnIcon from "@/components/admin/YarnIcon";
import { requireAdmin } from "@/lib/admin";

export default async function PanelLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { email } = await requireAdmin();

  return (
    <div className="min-h-screen bg-[#F4F1EC] text-ink">
      {/* Menu latéral (ordinateur) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-[#1B2336] text-white lg:flex">
        <div className="px-5 py-8">
          <Link href="/admin/dashboard" className="flex items-center gap-3">
            <YarnIcon className="h-9 w-9 shrink-0 text-white" />
            <span>
              <span className="block font-serif text-lg tracking-widest">
                TERA CROCHET
              </span>
              <span className="mt-0.5 block text-[10px] tracking-[0.25em] text-sand">
                ADMINISTRATION
              </span>
            </span>
          </Link>
        </div>

        <div className="flex-1">
          <AdminNav variant="sidebar" />
        </div>

        <div className="border-t border-white/10 px-5 py-4 text-xs">
          {email && <p className="truncate text-white/60">{email}</p>}
          <form action={logout} className="mt-3">
            <button
              type="submit"
              className="inline-flex items-center gap-2 text-white/85 transition hover:text-white"
            >
              <LogOut size={15} strokeWidth={1.6} /> Se déconnecter
            </button>
          </form>
        </div>
      </aside>

      {/* En-tête (téléphone) : logo et menu du compte */}
      <header className="relative z-40 bg-[#1B2336] px-4 pb-3 pt-4 text-white lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <Link href="/admin/dashboard" className="flex min-w-0 items-center gap-3">
            <YarnIcon className="h-11 w-11 shrink-0 text-white" />
            <span className="h-10 w-px shrink-0 bg-white/30" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block truncate font-serif text-xl tracking-wider">
                TERA CROCHET
              </span>
              <span className="mt-0.5 block text-[10px] tracking-[0.3em] text-sand">
                ADMINISTRATION
              </span>
            </span>
          </Link>
          <UserMenu email={email} logoutAction={logout} />
        </div>
      </header>

      {/* Onglets (téléphone) : restent visibles en faisant défiler */}
      <div className="sticky top-0 z-30 bg-[#1B2336] text-white shadow-md lg:hidden">
        <AdminNav variant="tabs" />
      </div>

      <div className="lg:pl-64">
        <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-10">{children}</div>

        <footer className="mx-auto max-w-6xl px-4 pb-8 sm:px-6 lg:px-10">
          <div className="flex items-center justify-center gap-3 rounded-full bg-white/70 px-4 py-3 text-xs text-muted">
            <svg
              viewBox="0 0 16 16"
              className="h-4 w-4 shrink-0 text-[#1B2336]"
              fill="currentColor"
              aria-hidden="true"
            >
              <rect x="1" y="8" width="3.5" height="7" rx="0.8" />
              <rect x="6.25" y="2" width="3.5" height="13" rx="0.8" />
              <rect x="11.5" y="5" width="3.5" height="10" rx="0.8" />
            </svg>
            <span className="text-ink">
              Tera Crochet © {new Date().getFullYear()}
            </span>
            <span aria-hidden="true">|</span>
            <span>Administration</span>
          </div>
        </footer>
      </div>
    </div>
  );
}