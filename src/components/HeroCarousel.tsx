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

// The default banner ships as ready-made AVIFs. Next's optimizer builds each size on
// demand, which made the first visitor on an unusual screen (e.g. Z Fold) wait.
const PREBUILT_SRCSET: Record<string, string> = {
  "/hero_banner_website.webp": "/hero_banner_website_1080.avif 1080w, /hero_banner_website_2016.avif 2016w",
  "/hero_banner_mobile.webp": "/hero_banner_mobile_720.avif 720w, /hero_banner_mobile_1024.avif 1024w",
};

// Tiny inlined previews shown until the real banner has downloaded.
const MOBILE_PREVIEW =
  "url(data:image/webp;base64,UklGRvYAAABXRUJQVlA4IOoAAAAwBgCdASoUAB4APu1qqU8ppiOiMBgIATAdiWYAnTOQb8Y3gXDudsNBFCuJKsc8bwVcbMd0j7mJPGiAAP59Yw4gGddqc+YDVwE8UMFWGCU3gNpO5CIOrz/HKiy6nvGuBHD67mMxHXsvTXRUiV6st8eiJ9lK16jPIwreyTcQHN1LThOBa4KlxJGBpyFjwJ2EswYJ0vvIz5hARPHX+QGVh5vaisbvPEocL0eNusEuxEwW4Zckz5LzrhpSeJ1UoJL7uzlas4P+pZnEou98aZ93gWlSVXb4Qa3Vz7jjOE5b/kScxzpknkfUo/AAAAA=)";
const DESKTOP_PREVIEW =
  "url(data:image/webp;base64,UklGRnIAAABXRUJQVlA4IGYAAAAwBACdASoUAAgAPu1iqU2ppaQiMAgBMB2JYgCdMoRwAB6glrbfgXe5qAAA/swdlO1GOXxz1ImkER6yp92JqUQ9HQgiosKKuL0tRPr6PXOjoQYjljUr56vqg8oqNSNEcv2iZUXAAAA=)";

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
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const imgRefs = useRef<(HTMLImageElement | null)[]>([]);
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
      // Only move to a slide whose image has arrived; otherwise wait another interval.
      let next = 0;
      for (let k = 1; k < count && !next; k++) {
        const img = imgRefs.current[(index + k) % count];
        if (img?.complete && img.naturalWidth > 0) next = k;
      }
      setIndex((prev) => prev + (document.hidden || !next ? count : next));
    }, interval);
    return () => clearTimeout(timer);
  }, [interval, count, index]);

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const dx = start.x - e.changedTouches[0].clientX;
    const dy = start.y - e.changedTouches[0].clientY;
    swiped.current = Math.abs(dx) > 10 || Math.abs(dy) > 10;
    if (count > 1 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) step(dx > 0 ? 1 : -1);
  };

  return (
    <section
      className="relative w-full overflow-hidden bg-surface-container select-none touch-pan-y touch-pinch-zoom"
      onTouchStart={(e) => {
        swiped.current = false;
        // Two fingers means pinch-zoom, not a swipe.
        touchStart.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
      }}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={() => { touchStart.current = null; }}
      onClickCapture={(e) => {
        // A swipe must never open the banner's link.
        if (swiped.current) { e.preventDefault(); e.stopPropagation(); }
        swiped.current = false;
      }}
    >
      {/* Ratios match the banner artwork: space is reserved and no text gets cropped. */}
      <div className="relative w-full aspect-[2/3] md:aspect-[2016/780]">
        <div aria-hidden="true" className="absolute inset-0 bg-cover bg-top md:hidden" style={{ backgroundImage: MOBILE_PREVIEW }} />
        <div aria-hidden="true" className="absolute inset-0 bg-cover bg-top hidden md:block" style={{ backgroundImage: DESKTOP_PREVIEW }} />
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
                {slide.mobileImageUrl && PREBUILT_SRCSET[slide.mobileImageUrl] && (
                  <source type="image/avif" media="(max-width: 767px)" srcSet={PREBUILT_SRCSET[slide.mobileImageUrl]} sizes="100vw" />
                )}
                {slide.mobileImageUrl && (
                  <source media="(max-width: 767px)" srcSet={srcSetFor(slide.mobileImageUrl, 1024, 1536, 900)} sizes="100vw" />
                )}
                {PREBUILT_SRCSET[slide.imageUrl] && (
                  <source type="image/avif" srcSet={PREBUILT_SRCSET[slide.imageUrl]} sizes="100vw" />
                )}
                <source srcSet={desktop} sizes="100vw" />
                <img
                  ref={(el) => { imgRefs.current[idx] = el; }}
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
