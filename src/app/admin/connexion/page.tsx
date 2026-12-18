import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/LoginForm";
import { getAdminContext } from "@/lib/admin";

export const metadata: Metadata = {
  title: "Connexion administrateur — TERA CROCHET",
  robots: { index: false, follow: false },
};

export default async function ConnexionPage() {
  // Déjà connecté en tant qu'administrateur : direction le tableau de bord.
  if (await getAdminContext()) redirect("/admin/dashboard");

  return (
    <main className="flex min-h-screen items-center justify-center bg-ivory px-6 py-16">
      <div className="w-full max-w-md rounded-2xl border border-line bg-white/50 p-8 sm:p-10">
        <div className="mb-8 text-center">
          <Image
            src="/logo/logo.png"
            alt="TERA CROCHET"
            width={160}
            height={80}
            className="mx-auto h-16 w-auto"
          />
          <h1 className="mt-6 font-serif text-3xl">Administration</h1>
          <p className="mt-2 text-sm text-muted">
            Accès réservé à l&apos;équipe de la boutique.
          </p>
        </div>

        <LoginForm />
      </div>
    </main>
  );
}