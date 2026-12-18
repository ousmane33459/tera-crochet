import Link from "next/link";
import { FaFacebookF, FaInstagram, FaWhatsapp } from "react-icons/fa6";
import { reviews } from "@/data/reviews";
import { FACEBOOK_URL, INSTAGRAM_URL, WHATSAPP_URL } from "@/lib/constants";

export default function Footer() {
  return (
    <>
      <footer id="contact" className="bg-[#30241C] px-6 py-14 text-ivory lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-12 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <h2 className="font-serif text-3xl tracking-widest">TERA CROCHET</h2>
            <p className="mt-3 text-xs tracking-[0.2em] text-sand">
              L&apos;AFRIQUE AU BOUT DES MAILLES
            </p>
            <p className="mt-6 max-w-sm text-sm leading-7 text-white/60">
              L&apos;élégance de l&apos;artisanat africain, imaginée et
              façonnée avec passion.
            </p>
            <div className="mt-6 flex gap-4">
              {INSTAGRAM_URL && (
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                >
                  <FaInstagram size={19} />
                </a>
              )}
              {FACEBOOK_URL && (
                <a
                  href={FACEBOOK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                >
                  <FaFacebookF size={19} />
                </a>
              )}
              <a href={WHATSAPP_URL} aria-label="WhatsApp">
                <FaWhatsapp size={20} />
              </a>
            </div>
          </div>

          <div>
            <h3 className="mb-5 text-xs tracking-[0.2em] text-sand">NAVIGATION</h3>
            <div className="flex flex-col gap-4 text-sm text-white/70">
              <Link href="/">Accueil</Link>
              <Link href="/boutique">Boutique</Link>
              <Link href="/favoris">Mes favoris</Link>
              <Link href="/#apropos">À propos</Link>
              {reviews.length > 0 && <Link href="/#avis">Avis</Link>}
            </div>
          </div>

          <div>
            <h3 className="mb-5 text-xs tracking-[0.2em] text-sand">INFORMATIONS</h3>
            <div className="flex flex-col gap-4 text-sm text-white/70">
              <a href="#">Livraison</a>
              <a href="#">Conditions générales</a>
              <a href="#">Politique de confidentialité</a>
              <a href={WHATSAPP_URL}>Contact</a>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-14 max-w-7xl border-t border-white/15 pt-7 text-center text-xs text-white/45">
          © {new Date().getFullYear()} TERA CROCHET. Tous droits réservés.
        </div>
      </footer>

      <a
        href={WHATSAPP_URL}
        aria-label="Nous contacter sur WhatsApp"
        className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105"
      >
        <FaWhatsapp size={28} />
      </a>
    </>
  );
}