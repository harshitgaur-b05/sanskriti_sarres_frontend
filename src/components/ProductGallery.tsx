"use client";

import { useEffect, useRef, useState } from "react";
import { optimizeImage } from "@/lib/image";

const AUTO_ADVANCE_MS = 3500;

/**
 * Swipeable product gallery that advances on its own.
 * Auto-play stops for good once the shopper takes over, waits while the mouse
 * is over a photo, and never starts for people who prefer reduced motion.
 */
export default function ProductGallery({ images, namedImages, name }: { images: string[]; namedImages: string[]; name: string }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const hovering = useRef(false);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const count = images.length;

  const goTo = (i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({ left: i * track.clientWidth, behavior: reduced ? "auto" : "smooth" });
  };

  useEffect(() => {
    if (!playing || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      const track = trackRef.current;
      if (!track || document.hidden || hovering.current) return;
      const box = track.getBoundingClientRect();
      if (box.bottom < 0 || box.top > window.innerHeight) return;
      const current = Math.round(track.scrollLeft / track.clientWidth);
      track.scrollTo({ left: ((current + 1) % count) * track.clientWidth, behavior: "smooth" });
    }, AUTO_ADVANCE_MS);
    return () => clearInterval(timer);
  }, [playing, count]);

  const choose = (i: number) => {
    setPlaying(false);
    goTo(i);
  };

  return (
    <div className="space-y-3" role="group" aria-roledescription="carousel" aria-label={`${name} photos`}>
      <div
        className="relative rounded-xl overflow-hidden bg-surface-container border border-outline-variant/30 shadow-lg aspect-[3/4] max-h-[85vh] w-full"
        onPointerEnter={(e) => { hovering.current = e.pointerType === "mouse"; }}
        onPointerLeave={() => { hovering.current = false; }}
      >
        <div
          ref={trackRef}
          tabIndex={0}
          aria-label="Product photos, scroll sideways for more"
          onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
          onPointerDown={() => setPlaying(false)}
          onWheel={(e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) setPlaying(false); }}
          onKeyDown={(e) => { if (e.key.startsWith("Arrow")) setPlaying(false); }}
          className="flex h-full overflow-x-auto snap-x snap-mandatory overscroll-x-contain"
        >
          {images.map((url, i) => (
            <img
              key={url}
              src={namedImages[i]?.startsWith("/") ? namedImages[i] : optimizeImage(url, 1200)}
              onError={(e) => {
                // A photo added minutes ago may not have its readable address yet.
                const original = optimizeImage(url, 1200);
                if (e.currentTarget.src !== original) e.currentTarget.src = original;
              }}
              alt={count > 1 ? `${name}, photo ${i + 1} of ${count}` : name}
              fetchPriority={i === 0 ? "high" : "low"}
              loading={i === 0 ? "eager" : "lazy"}
              decoding="async"
              draggable={false}
              className="w-full h-full flex-shrink-0 snap-center snap-always object-contain"
            />
          ))}
        </div>

        {count > 1 && (
          <>
            <span className="absolute top-3 right-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-white pointer-events-none">
              {index + 1} / {count}
            </span>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? "Pause photo slideshow" : "Play photo slideshow"}
              className="press absolute bottom-2 right-2 flex h-11 w-11 items-center justify-center rounded-full cursor-pointer"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                  {playing ? <path d="M7 5h4v14H7zM13 5h4v14h-4z" /> : <path d="M8 5v14l11-7z" />}
                </svg>
              </span>
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {images.map((url, i) => (
            <button
              key={url}
              type="button"
              onClick={() => choose(i)}
              aria-label={`View photo ${i + 1}`}
              aria-current={i === index}
              className={`press flex-shrink-0 w-16 h-20 md:w-20 md:h-24 rounded-md overflow-hidden border-2 cursor-pointer ${
                i === index ? "border-primary" : "border-outline-variant/30 hover:border-primary/60"
              }`}
            >
              <img src={optimizeImage(url, 200)} alt="" loading="lazy" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
