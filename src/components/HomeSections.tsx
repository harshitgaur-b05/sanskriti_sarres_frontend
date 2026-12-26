"use client";

import Link from "next/link";
import HomeMedia from "@/components/HomeMedia";
import type { HomeCategory, HomePromo } from "@/lib/homeSections";

export function CategorySection({ categories }: { categories: HomeCategory[] }) {
  return (
    <section className="py-10 md:py-14 bg-surface px-margin-mobile md:px-margin-desktop" id="shop-by-category">
      <div className="max-w-container-max mx-auto">
        <h2 className="font-headline-md md:font-headline-lg text-2xl md:text-headline-lg text-on-surface mb-6 md:mb-8">Shop by Category</h2>
        {/* Swipes sideways on small screens, one row on wide ones. */}
        <ul className="flex gap-3 md:gap-4 overflow-x-auto snap-x pb-2 lg:grid lg:grid-flow-col lg:auto-cols-fr lg:overflow-visible lg:pb-0">
          {categories.map((cat, i) => (
            <li key={`${cat.title}-${i}`} className="w-36 md:w-44 lg:w-auto flex-shrink-0 snap-start">
              <Link href={cat.targetUrl} className="press group block">
                <div className="relative aspect-[3/4] overflow-hidden rounded-md bg-surface-container">
                  <HomeMedia url={cat.mediaUrl} alt={cat.title} width={400} />
                </div>
                <h3 className="mt-2 text-center font-title-lg text-sm md:text-base text-on-surface leading-tight">{cat.title}</h3>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function PromoSection({ promos }: { promos: HomePromo[] }) {
  return (
    <section className="pb-10 md:pb-14 bg-surface px-margin-mobile md:px-margin-desktop" aria-label="Offers and collections">
      {/* Swipes on phones and tablets, one full-width row on wide screens. */}
      <div className="max-w-container-max mx-auto flex gap-3 md:gap-4 overflow-x-auto snap-x snap-mandatory pb-2 lg:grid lg:grid-cols-4 lg:overflow-visible lg:pb-0">
        {promos.map((promo, i) => (
          <article key={`${promo.title}-${i}`} className="group flex w-[82%] md:w-[44%] flex-shrink-0 snap-center flex-col overflow-hidden rounded-md bg-surface-container-low lg:w-auto">
            <div className="relative aspect-[4/5] overflow-hidden bg-surface-container">
              <HomeMedia url={promo.mediaUrl} alt={promo.title} width={800} sound />
              {/* Clicking the picture follows the card too; the button below is the keyboard link. */}
              <Link href={promo.targetUrl} tabIndex={-1} aria-hidden="true" className="absolute inset-0 z-10" />
            </div>
            <div className="flex flex-1 flex-col items-start p-4 md:p-5">
              <span className="font-label-md text-[10px] uppercase tracking-[0.2em] text-on-surface-variant">{promo.eyebrow}</span>
              <h2 className="font-headline-md text-xl md:text-2xl text-on-surface mt-1 leading-tight">{promo.title}</h2>
              <p className="font-body-md text-xs md:text-sm text-on-surface-variant mt-1.5 mb-4">{promo.text}</p>
              <Link href={promo.targetUrl} className="press mt-auto px-5 py-3 bg-primary text-on-primary font-label-md text-xs uppercase tracking-widest hover:bg-tertiary-container transition-colors">
                {promo.buttonLabel}
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
