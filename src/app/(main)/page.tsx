"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { priceCategories, mockProducts } from "@/lib/mockData";
import { useCart } from "@/lib/CartContext";
import { optimizeImage } from "@/lib/image";
import HeroCarousel from "@/components/HeroCarousel";
import WeddingCeremoniesSection from "@/components/WeddingCeremoniesSection";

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

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [heroSlides, setHeroSlides] = useState<{ imageUrl: string; mobileImageUrl?: string; targetUrl?: string }[]>([DEFAULT_HERO_SLIDE]);
  const [heroInterval, setHeroInterval] = useState<number>(4000);
  const { addToCart } = useCart();

  useEffect(() => {
    // Fetch dynamic products from MongoDB backend
    fetch(`${BACKEND_URL}/api/products?t=${Date.now()}`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (data && data.length > 0) {
          setProducts(data);
        }
      })
      .catch((err) => console.log("Backend offline or error", err));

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
      {/* Dynamic Auto-Scrolling Hero Carousel */}
      <HeroCarousel slides={heroSlides} interval={heroInterval} />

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
            {priceCategories.map((cat) => (
              <Link
                key={cat.id}
                href="/products"
                className="group flex flex-col bg-surface-container-lowest p-2 md:p-3 rounded-md shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="aspect-square overflow-hidden mb-3 bg-surface-container rounded-sm">
                  <img
                    src={cat.image}
                    alt={cat.label}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <div className="text-center md:text-left">
                  <h3 className="font-title-lg text-sm md:text-lg text-on-surface group-hover:text-primary transition-colors leading-tight">{cat.label}</h3>
                  <p className="font-label-md text-[8px] md:text-[9px] uppercase tracking-widest text-on-surface-variant mt-1 hidden sm:block">{cat.sublabel}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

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
            {displayProducts.map((product) => {
              const pid = (product as any)._id || product.id;
              // Simulate a 15% discount display price
              const price = Number(product.price);
              const fakeOriginal = Math.round(price * 1.15 / 100) * 100;
              return (
                <div key={pid} className="group bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col border border-gray-100">
                  <Link href={`/products/${pid}`} className="relative overflow-hidden bg-surface-container block">
                    {/* Vertical New Arrivals badge — absolute overlay, does NOT push image */}
                    <div className="absolute top-0 left-0 z-10 h-full w-6 flex items-start pt-2 pointer-events-none">
                      <span className="bg-rose-600 text-white text-[8px] font-bold uppercase leading-tight px-0.5 py-1"
                        style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)', letterSpacing: '0.12em' }}>
                        {(product as any).isBestSeller ? 'Best Seller' : 'New Arrivals'}
                      </span>
                    </div>
                    <img
                      src={optimizeImage(product.image || "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800", 600)}
                      alt={product.name}
                      loading="lazy"
                      className="w-full aspect-[3/4] object-cover object-top group-hover:scale-105 transition-transform duration-700"
                    />
                    {/* Wishlist + Quick View icons bottom right */}
                    <div className="absolute bottom-2 right-2 flex gap-1.5 z-10">
                      <button
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                        className="w-7 h-7 rounded-full bg-white/90 flex items-center justify-center shadow"
                        aria-label="Wishlist"
                      >
                        <span className="material-symbols-outlined text-[16px] text-gray-600">favorite</span>
                      </button>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          addToCart({ id: pid, name: product.name, price, image: product.image, category: product.category });
                        }}
                        className="w-7 h-7 rounded-full bg-white/90 flex items-center justify-center shadow"
                        aria-label="Quick Add"
                      >
                        <span className="material-symbols-outlined text-[16px] text-gray-600">shopping_bag</span>
                      </button>
                    </div>
                  </Link>
                  <div className="p-2.5 md:p-3 flex flex-col flex-1">
                    <Link href={`/products/${pid}`} className="font-semibold text-[12px] md:text-sm text-gray-900 mb-1 line-clamp-2 leading-snug hover:text-rose-700 transition-colors">
                      {product.name}
                    </Link>
                    <div className="flex items-center gap-1.5 flex-wrap mt-auto pt-1">
                      <span className="text-[13px] md:text-sm font-bold text-gray-900">₹{price.toLocaleString("en-IN")}</span>
                      <span className="text-[10px] text-gray-400 line-through">₹{fakeOriginal.toLocaleString("en-IN")}</span>
                      <span className="text-[10px] font-bold text-[#8B1A1A]">15% OFF</span>
                    </div>
                  </div>
                </div>
              );
            })}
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
                <img alt="Editorial bride showcasing Sanskriti Sarees Mill bespoke wedding collection saree" className="w-full h-auto object-cover object-top aspect-[4/5] lg:aspect-auto lg:max-h-[760px]" src="/aboutimage.png"/>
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
        <div className="max-w-2xl mx-auto">
          <h2 className="font-headline-md md:font-headline-lg text-3xl md:text-headline-lg mb-6">Discover the Full Archive</h2>
          <p className="font-body-md text-sm md:text-base text-surface-dim mb-8">Browse our entire collection of handwoven sarees, organized by craft, region, and occasion.</p>
          <Link href="/products" className="inline-flex items-center justify-center px-10 py-4 bg-surface text-on-surface font-label-md text-xs uppercase tracking-widest hover:bg-surface-container-high transition-colors shadow-lg">
            Shop All Products
          </Link>
        </div>
      </section>
    </>
  );
}