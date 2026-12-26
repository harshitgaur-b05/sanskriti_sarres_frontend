"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { priceCategories, mockProducts } from "@/lib/mockData";
import Image from "next/image";
import ProductCard, { ProductCardSkeleton } from "@/components/ProductCard";
import { optimizeImage } from "@/lib/image";
import Reveal from "@/components/Reveal";
import TrustStrip from "@/components/TrustStrip";
import HeroCarousel from "@/components/HeroCarousel";
import WeddingCeremoniesSection from "@/components/WeddingCeremoniesSection";
import { CategorySection, PromoSection } from "@/components/HomeSections";
import { withDefaults, withProductPhotos, type HomeSections } from "@/lib/homeSections";

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  image?: string;
  category: string;
  isBestSeller?: boolean;
}

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

const DEFAULT_HERO_SLIDE = {
  imageUrl: "/hero_banner_website.webp",
  mobileImageUrl: "/hero_banner_mobile.webp",
  targetUrl: "/products",
};

export default function HomePage({
  initialProducts,
  initialHome,
}: {
  initialProducts: Product[];
  initialHome?: Partial<HomeSections> | null;
}) {
  const [home, setHome] = useState(() => withDefaults(initialHome));
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [heroSlides, setHeroSlides] = useState<{ imageUrl: string; mobileImageUrl?: string; targetUrl?: string }[]>([DEFAULT_HERO_SLIDE]);
  const [heroInterval, setHeroInterval] = useState<number>(4000);
  const [loading, setLoading] = useState(initialProducts.length === 0);

  useEffect(() => {
    // Fetch dynamic products from MongoDB backend
    fetch(`${BACKEND_URL}/api/products?t=${Date.now()}`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (data && data.length > 0) {
          setProducts(data);
        }
      })
      .catch((err) => console.log("Backend offline or error", err))
      .finally(() => setLoading(false));

    fetch(`${BACKEND_URL}/api/admin/home`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => data && setHome(withDefaults(data)))
      .catch((err) => console.log("Homepage sections error", err));

    // Fetch dynamic hero carousel config from MongoDB backend
    fetch(`${BACKEND_URL}/api/admin/hero`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          let fetchedSlides: { imageUrl: string; mobileImageUrl?: string; targetUrl?: string }[] = [];
          if (Array.isArray(data.slides) && data.slides.length > 0) {
            fetchedSlides = data.slides;
          } else if (Array.isArray(data.images) && data.images.length > 0) {
            fetchedSlides = data.images.map((img: string) => ({ imageUrl: img, targetUrl: "/products" }));
          } else if (data.imageUrl) {
            fetchedSlides = [{ imageUrl: data.imageUrl, targetUrl: "/products" }];
          }

          if (fetchedSlides.length > 0) {
            // Keep default slide as Slide #1, append backend slides after (excluding duplicates)
            const additionalSlides = fetchedSlides.filter(
              (s) => s.imageUrl !== DEFAULT_HERO_SLIDE.imageUrl
            );
            setHeroSlides([DEFAULT_HERO_SLIDE, ...additionalSlides]);
          }
          if (typeof data.interval === "number") {
            setHeroInterval(data.interval);
          }
        }
      })
      .catch((err) => console.log("Hero config error", err));
  }, []);

  // Filter best seller products or fallback to initial ones
  const displayProducts =
    products.length > 0
      ? products.filter((p) => p.isBestSeller).length > 0
        ? products.filter((p) => p.isBestSeller).slice(0, 8)
        : products.slice(0, 8)
      : mockProducts.slice(0, 4);

  return (
    <>
      <h1 className="sr-only">Sanskriti Sarees Mill: Sarees and Lehengas in Shahdara, Delhi</h1>
      {/* Dynamic Auto-Scrolling Hero Carousel */}
      <HeroCarousel slides={heroSlides} interval={heroInterval} />
      <TrustStrip />

      <CategorySection categories={withProductPhotos(home.categories, products)} />
      <PromoSection promos={withProductPhotos(home.promos, products)} />

      {/* Bestsellers Section */}
      <section className="py-12 md:py-16 lg:py-24 bg-surface-container-low px-margin-mobile md:px-margin-desktop" id="bestsellers">
        <div className="max-w-container-max mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 md:mb-12 text-center md:text-left">
            <div>
              <span className="font-label-md text-[10px] md:text-xs uppercase tracking-[0.25em] text-on-surface-variant block mb-2">Curated Releases</span>
              <h2 className="font-headline-md md:font-headline-lg text-2xl md:text-headline-lg text-on-surface">Top Sellers & New Handlooms</h2>
            </div>
            <Link href="/products" className="mt-4 md:mt-0 inline-flex items-center justify-center gap-2 font-label-md text-xs uppercase tracking-widest text-on-surface hover:text-outline transition-colors group">
              <span>View All Editions</span>
              <span className="material-symbols-outlined text-base group-hover:translate-x-1 transition-transform">arrow_forward</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
            {loading
              ? Array.from({ length: 4 }, (_, i) => <ProductCardSkeleton key={i} />)
              : displayProducts.map((product, i) => (
                  <Reveal key={(product as { _id?: string })._id || product.id} delay={(i % 4) * 50}>
                    <ProductCard product={product} />
                  </Reveal>
                ))}
          </div>
        </div>
      </section>

      {/* Shop by Price Section */}
      <section className="py-12 md:py-16 lg:py-24 bg-surface px-margin-mobile md:px-margin-desktop" id="shop-by-price">
        <div className="max-w-container-max mx-auto">
          <div className="flex flex-col mb-8 md:mb-12 items-center md:items-start text-center md:text-left">
            <h2 className="font-headline-md md:font-headline-lg text-2xl md:text-headline-lg text-on-surface">Shop by Price</h2>
            <p className="font-body-md text-xs md:text-body-md text-on-surface-variant max-w-xl mt-2">
              Accessible handloom elegance to generational museum-grade heirlooms. Explore our authentic handwoven edits grouped by budget.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-6">
            {priceCategories.map((cat, i) => (
              <Reveal key={cat.id} delay={i * 40}>
              <Link
                href={`/products?${cat.query}`}
                className="press group flex flex-col h-full bg-surface-container-lowest p-2 md:p-3 rounded-md shadow-sm hover:shadow-md"
              >
                <div className="aspect-square overflow-hidden mb-3 bg-surface-container rounded-sm">
                  <img
                    src={optimizeImage(cat.image, 400)}
                    alt={cat.label}
                    width={300}
                    height={300}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ease-out"
                  />
                </div>
                <div className="text-center md:text-left">
                  <h3 className="font-title-lg text-sm md:text-lg text-on-surface group-hover:text-primary transition-colors leading-tight">{cat.label}</h3>
                  <p className="font-label-md text-[8px] md:text-[9px] uppercase tracking-widest text-on-surface-variant mt-1 hidden sm:block">{cat.sublabel}</p>
                </div>
              </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Wedding Ceremonies Jharokha Section */}
      <WeddingCeremoniesSection />

      {/* Wedding Collection Section */}
      <section className="py-12 md:py-16 lg:py-24 bg-surface px-margin-mobile md:px-margin-desktop" id="wedding-collection">
        <div className="max-w-container-max mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7 relative order-2 lg:order-1">
              <div className="rounded-xl overflow-hidden shadow-xl bg-surface-container">
                <Image alt="Editorial bride showcasing Sanskriti Sarees Mill bespoke wedding collection saree" className="w-full h-auto object-cover object-top aspect-[4/5] lg:aspect-auto lg:max-h-[760px]" src="/aboutimage.png" width={864} height={1152} sizes="(min-width: 1024px) 58vw, 100vw"/>
              </div>
              <div className="absolute -bottom-4 right-4 md:-bottom-6 md:-right-4 lg:right-8 bg-surface-container-lowest p-4 md:p-6 rounded-lg shadow-xl max-w-[240px] md:max-w-xs border border-surface-container">
                <span className="font-label-md text-[8px] md:text-[10px] uppercase tracking-widest text-on-surface-variant block mb-1">Couture Service</span>
                <p className="font-headline-md text-sm md:text-base text-on-surface leading-tight">"The Muhurtham drape made my wedding feel like an archival royal portrait."</p>
              </div>
            </div>

            <div className="lg:col-span-5 lg:pl-6 order-1 lg:order-2 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-surface-container rounded-full mb-4">
                <span className="material-symbols-outlined text-sm text-tertiary-container">favorite</span>
                <span className="font-label-md text-[9px] md:text-[10px] uppercase tracking-[0.2em] text-on-surface">Curated Bridal Trousseau</span>
              </div>
              <h2 className="font-headline-md md:font-headline-lg text-3xl md:text-headline-lg text-on-surface mb-4 leading-tight">
                The Sanctum of Wedding Heirlooms
              </h2>
              <p className="font-body-md text-sm md:text-body-md text-on-surface-variant mb-8 leading-relaxed">
                From sunrise Muhurtham ceremonies wrapped in heavy pure gold zari Kanjeevarams to evening Receptions glowing under champagne Banarasi Kadhuwas. We curate your multi-day bridal wardrobe directly with hereditary weavers.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8 text-left">
                <div className="bg-surface-container-low p-4 rounded-md">
                  <span className="font-headline-md text-sm md:text-base text-on-surface block mb-1">Muhurtham</span>
                  <p className="font-caption text-xs text-on-surface-variant">Heavy Kanjivaram Korvai with pure temple zari borders</p>
                </div>
                <div className="bg-surface-container-low p-4 rounded-md">
                  <span className="font-headline-md text-sm md:text-base text-on-surface block mb-1">Reception</span>
                  <p className="font-caption text-xs text-on-surface-variant">Regal Kadhuwa Banarasis with antique zari bootas</p>
                </div>
              </div>

              <Link href="/products" className="inline-flex items-center justify-center px-8 py-3 bg-primary text-on-primary font-label-md text-xs uppercase tracking-widest hover:bg-tertiary-container transition-colors shadow-md w-full sm:w-auto">
                Explore Bridal Silks
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* About Us Section */}
      <section className="py-12 md:py-16 lg:py-24 bg-surface-container-lowest border-t border-outline-variant/20 px-margin-mobile md:px-margin-desktop" id="about">
        <div className="max-w-4xl mx-auto text-center">
          <span className="font-label-md text-[10px] md:text-xs uppercase tracking-[0.25em] text-on-surface-variant block mb-4">About Sanskriti Sarees Mill</span>
          <h2 className="font-headline-md md:font-headline-lg text-2xl md:text-headline-lg text-on-surface mb-6">Local Saree Retail Shop in Shahdara, Delhi</h2>
          <p className="font-body-md md:font-body-lg text-sm md:text-body-lg text-on-surface-variant mb-10 leading-relaxed">
            Located on Main 100 Feet Road, Shahdara, Delhi, Sanskriti Sarees Mill curates traditional drapes, bridal collections, and festive ethnic sarees. We are committed to honest pricing, quality fabric selection, and transparent customer service for saree enthusiasts across India.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <div className="flex items-center gap-4 bg-surface-container-low px-6 py-4 rounded-full w-full sm:w-auto">
              <div className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center flex-shrink-0">
                <span className="material-symbols-outlined text-xl">storefront</span>
              </div>
              <div className="text-left">
                <h4 className="font-label-md text-[10px] md:text-xs uppercase tracking-widest text-on-surface">Shahdara, Delhi Store</h4>
                <p className="font-caption text-[9px] md:text-[10px] text-on-surface-variant">D 663, Main 100 Feet Rd, Delhi 110093</p>
              </div>
            </div>
            <Link href="/about" className="inline-flex items-center gap-2 font-label-md text-xs uppercase tracking-widest text-on-surface hover:text-primary transition-colors">
              <span>Learn More About Us</span>
              <span className="material-symbols-outlined text-sm">open_in_new</span>
            </Link>
            <a
              href="https://www.instagram.com/sanskriti.sareemill/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-label-md text-xs uppercase tracking-widest text-on-surface hover:text-primary transition-colors"
            >
              <svg className="w-4 h-4 text-primary flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
              <span>Instagram</span>
            </a>
          </div>
        </div>
      </section>

      {/* All Products Bottom CTA */}
      <section className="py-16 md:py-24 bg-primary text-on-primary text-center px-margin-mobile md:px-margin-desktop">
        <Reveal className="max-w-2xl mx-auto">
          <h2 className="font-headline-md md:font-headline-lg text-3xl md:text-headline-lg mb-6">Discover the Full Archive</h2>
          <p className="font-body-md text-sm md:text-base text-surface-dim mb-8">Browse our entire collection of handwoven sarees, organized by craft, region, and occasion.</p>
          <Link href="/products" className="inline-flex items-center justify-center px-10 py-4 bg-surface text-on-surface font-label-md text-xs uppercase tracking-widest hover:bg-surface-container-high transition-colors shadow-lg">
            Shop All Products
          </Link>
        </Reveal>
      </section>
    </>
  );
}