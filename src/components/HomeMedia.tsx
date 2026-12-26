"use client";

import { useEffect, useRef, useState } from "react";
import { imageSource, isVideo, videoSources } from "@/lib/homeSections";

interface Props {
  url: string;
  alt: string;
  width: number;
  /** Adds a button to turn the video's sound on and off. */
  sound?: boolean;
}

/** A card's photo or muted looping video. Videos only play while on screen. */
export default function HomeMedia({ url, alt, width, sound = false }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const el = video.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? el.play().catch(() => {}) : el.pause()),
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [url]);

  if (!url) {
    return (
      <div className="w-full h-full flex items-center justify-center text-center p-3 font-label-md text-[10px] uppercase tracking-widest text-on-surface-variant">
        Coming soon
      </div>
    );
  }

  if (!isVideo(url)) {
    return (
      <img
        src={imageSource(url, width)}
        alt={alt}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300 ease-out"
      />
    );
  }

  const { src, poster } = videoSources(url, width);
  return (
    <>
      <video ref={video} src={src} poster={poster} muted={muted} loop playsInline preload="none" aria-label={alt} className="w-full h-full object-cover" />
      {sound ? (
        <button
          type="button"
          aria-pressed={!muted}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setMuted(!muted);
            video.current?.play().catch(() => {});
          }}
          className="press absolute top-3 right-3 z-20 flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-2 text-[11px] font-semibold text-white"
        >
          <span aria-hidden="true" className="material-symbols-outlined text-sm">{muted ? "volume_off" : "volume_up"}</span>
          {muted ? "Tap for sound" : "Mute"}
        </button>
      ) : (
        <span className="absolute top-2 left-2 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-white">▶ Video</span>
      )}
    </>
  );
}
