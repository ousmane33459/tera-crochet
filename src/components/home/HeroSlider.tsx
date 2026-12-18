"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Play,
  ShoppingBag,
} from "lucide-react";
import { PROMO_VIDEO_URL } from "@/lib/constants";

// Ajoute d'autres images ici pour activer le slider
const heroSlides = ["/images/hero.jpg"];

export default function HeroSlider() {
  const [slide, setSlide] = useState(0);
  const hasSlider = heroSlides.length > 1;

  const nextSlide = () => setSlide((s) => (s + 1) % heroSlides.length);
  const prevSlide = () =>
    setSlide((s) => (s - 1 + heroSlides.length) % heroSlides.length);

  return (
    <section
      id="accueil"
      className="relative min-h-[600px] overflow-hidden bg-[#F3DCC3] lg:min-h-[700px]"
    >
      <Image
        key={heroSlides[slide]}
        src={heroSlides[slide]}
        alt="Mannequins portant des vêtements TERA CROCHET"
        fill
        priority
        sizes="100vw"
        className="object-cover object-[72%_center]"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#F6E3CC]/90 via-[#F6E3CC]/55 to-transparent lg:hidden" />

      <div className="relative mx-auto flex min-h-[600px] max-w-7xl items-center px-6 pb-24 pt-36 lg:min-h-[700px] lg:px-12 lg:pt-32">
        <div className="max-w-xl">
          <h1 className="font-serif text-5xl font-bold leading-[1.1] text-[#5E3416] sm:text-6xl lg:text-7xl">
            TERA CROCHET
          </h1>
          <p className="mt-3 font-serif text-2xl italic text-ink sm:text-3xl">
            L&apos;Afrique au bout des mailles
          </p>
          <p className="mt-6 max-w-md text-base leading-8 text-ink/85">
            Découvrez notre collection unique de vêtements crochetés,
            alliant tradition, élégance et modernité.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link href="/boutique" className="primary-button">
              <ShoppingBag size={17} /> Découvrir la boutique{" "}
              <ArrowRight size={16} />
            </Link>
            {PROMO_VIDEO_URL && (
              <a
                href={PROMO_VIDEO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="secondary-button"
              >
                <Play size={15} fill="currentColor" /> Voir la vidéo
              </a>
            )}
          </div>
        </div>
      </div>

      {hasSlider && (
        <>
          <button
            onClick={prevSlide}
            aria-label="Image précédente"
            className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-cocoa text-white transition hover:bg-cocoa-dark"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={nextSlide}
            aria-label="Image suivante"
            className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-cocoa text-white transition hover:bg-cocoa-dark"
          >
            <ChevronRight size={20} />
          </button>

          <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-2.5">
            {heroSlides.map((_, i) => (
              <button
                key={i}
                onClick={() => setSlide(i)}
                aria-label={`Image ${i + 1}`}
                className={`rounded-full transition ${
                  i === slide
                    ? "h-3.5 w-3.5 bg-white ring-2 ring-cocoa/40"
                    : "h-2.5 w-2.5 bg-white/70"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}