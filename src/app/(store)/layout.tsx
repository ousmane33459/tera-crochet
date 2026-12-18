import type { Metadata } from "next";
import { Geist, Playfair_Display } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

// Tant que le site n'est pas officiellement lancé, les moteurs de recherche
// ne doivent pas l'indexer. Au lancement : ajouter NEXT_PUBLIC_ALLOW_INDEXING=true
// dans les variables d'environnement de Vercel, puis redéployer.
const allowIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";

export const metadata: Metadata = {
  title: "TERA CROCHET — L'Afrique au bout des mailles",
  description:
    "Vêtements et accessoires en crochet faits main. Découvrez nos créations uniques, livrées partout au Sénégal.",
  robots: allowIndexing
    ? { index: true, follow: true }
    : { index: false, follow: false },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body className={`${geistSans.variable} ${playfair.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}