"use client";

import Link from "next/link";
import { getImageProps } from "next/image";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { optimizeImage } from "@/lib/image";

export interface HeroSlide {
  imageUrl: string;
  mobileImageUrl?: string;
  targetUrl?: string;
}

interface HeroCarouselProps {
  slides?: HeroSlide[];
  images?: string[];
  interval?: number;
}

export const DEFAULT_HERO_SLIDE: HeroSlide = {
  imageUrl: "/hero_banner_website.webp",
  mobileImageUrl: "/hero_banner_mobile.webp",
  targetUrl: "/products",
};

// Local files go through Next's optimizer; remote ones through their CDN.
function srcSetFor(url: string, width: number, height: number, cdnWidth: number) {
  if (!url.startsWith("/")) return optimizeImage(url, cdnWidth);
  const { props } = getImageProps({ src: url, alt: "", width, height, sizes: "100vw", quality: 60 });
  return props.srcSet;
}

export default function HeroCarousel({ slides = [], images = [], interval = 4000 }: HeroCarouselProps) {
  const activeSlides: HeroSlide[] =
    slides.length > 0
      ? slides
      : images.length > 0
        ? images.map((img) => ({ imageUrl: img, targetUrl: "/products" }))
        : [DEFAULT_HERO_SLIDE];

  const [index, setIndex] = useState(0);
  // Later slides are not downloaded until the first one has had the network to itself.
  const [armed, setArmed] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const count = activeSlides.length;
  const currentIndex = index % count;

  const step = useCallback((delta: number) => {
    setArmed(true);
    setIndex((prev) => (prev + delta + count) % count);
  }, [count]);

  useEffect(() => {
    const timer = setTimeout(() => setArmed(true), 2500);
    return () => clearTimeout(timer);
  }, []);

  // Restarts after every change, so a manual swipe gets a full interval too.
  useEffect(() => {
    if (count <= 1 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => {
      if (!document.hidden) step(1);
      else setIndex((prev) => prev + count);
    }, interval);
    return () => clearTimeout(timer);
  }, [interval, count, index, step]);

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) step(diff > 0 ? 1 : -1);
    touchStartX.current = null;
  };

  return (
    <section
      className="relative w-full overflow-hidden bg-black select-none"
      onTouchStart={(e) => { touchStartX.current = e.touches[0].clientX; }}
      onTouchEnd={handleTouchEnd}
    >
      {/* Ratios match the banner artwork: space is reserved and no text gets cropped. */}
      <div className="relative w-full aspect-[2/3] md:aspect-[2016/780]">
        {activeSlides.map((slide, idx) => {
          if (idx > 0 && !armed) return null;
          const isActive = idx === currentIndex;
          const targetUrl = slide.targetUrl || "/products";
          const isExternal = /^https?:\/\//.test(targetUrl);
          const desktop = srcSetFor(slide.imageUrl, 2016, 780, 1600);

          return (
            <Link
              key={slide.imageUrl}
              href={targetUrl}
              target={isExternal ? "_blank" : undefined}
              rel={isExternal ? "noopener noreferrer" : undefined}
              aria-hidden={!isActive}
              tabIndex={isActive ? undefined : -1}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                isActive ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
              }`}
            >
              <picture>
                {slide.mobileImageUrl && (
                  <source media="(max-width: 767px)" srcSet={srcSetFor(slide.mobileImageUrl, 1024, 1536, 900)} sizes="100vw" />
                )}
                <source srcSet={desktop} sizes="100vw" />
                <img
                  alt="Sanskriti Sarees Mill collection banner"
                  src={optimizeImage(slide.imageUrl, 1600)}
                  fetchPriority={idx === 0 ? "high" : "low"}
                  className="w-full h-full object-cover object-top"
                />
              </picture>
            </Link>
          );
        })}

        {count > 1 && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 flex">
            {activeSlides.map((slide, idx) => (
              <button
                key={slide.imageUrl}
                type="button"
                onClick={() => { setArmed(true); setIndex(idx); }}
                className="flex h-6 w-6 items-center justify-center cursor-pointer"
                aria-label={`Go to slide ${idx + 1}`}
                aria-current={idx === currentIndex}
              >
                <span className={`h-2 w-2 rounded-full bg-white transition-[transform,opacity] duration-200 ease-out ${idx === currentIndex ? "scale-125 opacity-100" : "opacity-50"}`} />
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
