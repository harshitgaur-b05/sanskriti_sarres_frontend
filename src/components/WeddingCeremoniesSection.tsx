"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";

interface WeddingCeremony {
  id: string;
  title: string;
  shortTitle: string;
  ritualTag: string;
  image: string;
  alt: string;
  weaves: string[];
  palette: { name: string; hex: string }[];
  details: string;
  stylingNote: string;
  occasionTiming: string;
}

const WEDDING_CEREMONIES: WeddingCeremony[] = [
  {
    id: "engagement",
    title: "Engagement Edit",
    shortTitle: "Engagement",
    ritualTag: "Ring Ceremony & Sagai",
    image: "/wedding/engagement.jpg",
    alt: "Two brides in ivory champagne tissue silk and deep maroon zari engagement sarees in a sunlit courtyard",
    weaves: ["Tissue Silk", "Velvet-Border Banarasi", "Resham Organza"],
    palette: [
      { name: "Champagne Ivory", hex: "#E6D7BE" },
      { name: "Wine Maroon", hex: "#6B1D28" },
      { name: "Antique Zari", hex: "#C59B43" },
    ],
    details:
      "Luminous tissue silks and rich wine-maroon zari drapes crafted for daytime ring exchanges and formal family blessings.",
    stylingNote:
      "Pair champagne tissue drapes with uncut kundan chokers and floral gajra buns; keep blouse sleeves tailored to highlight woven borders.",
    occasionTiming: "Morning to Afternoon",
  },
  {
    id: "cocktail",
    title: "Cocktail Edit",
    shortTitle: "Cocktail",
    ritualTag: "Evening Soirée & Toast",
    image: "/wedding/cocktail.jpg",
    alt: "Two women wearing dusty mauve shimmer tissue and midnight black sequinned cocktail sarees",
    weaves: ["Sequinned Georgette", "Metallic Tissue", "Satin Crepe Silk"],
    palette: [
      { name: "Midnight Noir", hex: "#1B1B1E" },
      { name: "Dusty Mauve", hex: "#B9848C" },
      { name: "Burnished Gold", hex: "#B89047" },
    ],
    details:
      "Fluid, sculpted evening silhouettes in shimmer tissue and tonal sequins that catch warm chandelier light effortlessly.",
    stylingNote:
      "Opt for sleek open-pallu draping with sleeveless or sweetheart velvet blouses for contemporary evening poise.",
    occasionTiming: "Evening & Late Night",
  },
  {
    id: "reception",
    title: "Reception Edit",
    shortTitle: "Reception",
    ritualTag: "Grand Evening Banquet",
    image: "/wedding/reception.jpg",
    alt: "Two women in antique bronze Banarasi tissue and rani pink pure zari silk reception sarees",
    weaves: ["Kadhuwa Banarasi", "Pure Kanjeevaram Korvai", "Gold Zari Brocade"],
    palette: [
      { name: "Rani Pink", hex: "#C21E56" },
      { name: "Antique Bronze", hex: "#B79256" },
      { name: "Temple Gold", hex: "#D4AF37" },
    ],
    details:
      "Heirloom-grade handwoven brocades and opulent korvai borders woven to command the grand reception stage.",
    stylingNote:
      "Highlight the rich woven pallu with a traditional pleated shoulder pin and layered heritage polki necklaces.",
    occasionTiming: "Grand Evening",
  },
  {
    id: "sangeet",
    title: "Sangeet Edit",
    shortTitle: "Sangeet",
    ritualTag: "Music & Dance Celebrations",
    image: "/wedding/sangeet.jpg",
    alt: "Two women dressed in ivory pearl-embellished silk and champagne gold brocade sangeet sarees",
    weaves: ["Pearl-Work Silk", "Chanderi Brocade", "Lightweight Katan Silk"],
    palette: [
      { name: "Pearl Ivory", hex: "#F3EDE2" },
      { name: "Champagne Gold", hex: "#CEB176" },
      { name: "Soft Marigold", hex: "#E09F3E" },
    ],
    details:
      "Featherlight pure silks with delicate pearl handwork and woven gold motifs, balanced for effortless dancing.",
    stylingNote:
      "Secure the pallu neatly at the waist or wrist with a slim waist-belt so you can move freely through performances.",
    occasionTiming: "Twilight & Night",
  },
  {
    id: "mehendi",
    title: "Mehendi Edit",
    shortTitle: "Mehendi",
    ritualTag: "Sunlit Henna Courtyard",
    image: "/wedding/mehendi.jpg",
    alt: "Two joyful women in peacock teal Kanjeevaram silk and emerald green bandhani mehendi sarees",
    weaves: ["Bandhani Silk", "Kanjeevaram Silk", "Handloom Leheriya"],
    palette: [
      { name: "Emerald Green", hex: "#1B6B42" },
      { name: "Peacock Teal", hex: "#0E6275" },
      { name: "Marigold Zari", hex: "#D99B26" },
    ],
    details:
      "Joyful jewel-toned emerald and peacock weaves celebrating outdoor courtyard henna ceremonies with breathable comfort.",
    stylingNote:
      "Half-sleeved blouses keep wrists clear for fresh henna while floral jhumkas echo sunlit marigold decor.",
    occasionTiming: "Sunlit Afternoon",
  },
];

// Non-uniform stagger offsets (emil-design-eng: 30-80ms intervals, under 160ms total spread)
const STAGGER_DELAYS_MS = [0, 45, 85, 120, 150];

// Outer double-line scalloped Mughal jharokha arch path in 300x400 space
const INNER_ARCH_PATH =
  "M 14 396 L 14 142 Q 14 114, 38 104 Q 40 78, 70 74 Q 76 52, 108 50 C 126 42, 142 24, 150 10 C 158 24, 174 42, 192 50 Q 224 52, 230 74 Q 260 78, 262 104 Q 286 114, 286 142 L 286 396 Z";
const OUTER_ARCH_PATH =
  "M 7 396 L 7 140 Q 7 109, 34 99 Q 36 72, 67 68 Q 73 45, 106 43 C 125 35, 142 18, 150 2 C 158 18, 175 35, 194 43 Q 227 45, 233 68 Q 264 72, 266 99 Q 293 109, 293 140 L 293 396";

export default function WeddingCeremoniesSection() {
  const rawId = useId();
  const clipId = `jharokha-clip-${rawId.replace(/:/g, "")}`;

  const sectionRef = useRef<HTMLElement | null>(null);
  const transitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [isVisible, setIsVisible] = useState(false);
  const [activeId, setActiveId] = useState<string>(WEDDING_CEREMONIES[0].id);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Trigger single entrance animation when section enters viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "-40px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
    };
  }, []);

  const handleSelectCeremony = (id: string) => {
    if (id === activeId) return;
    if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);

    setIsTransitioning(true);
    // Short blur/opacity bridge (130ms) so rapid switches retarget cleanly
    transitionTimerRef.current = setTimeout(() => {
      setActiveId(id);
      setIsTransitioning(false);
    }, 130);
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = WEDDING_CEREMONIES[(index + 1) % WEDDING_CEREMONIES.length];
      handleSelectCeremony(next.id);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prev =
        WEDDING_CEREMONIES[
          (index - 1 + WEDDING_CEREMONIES.length) % WEDDING_CEREMONIES.length
        ];
      handleSelectCeremony(prev.id);
    }
  };

  const activeCeremony =
    WEDDING_CEREMONIES.find((c) => c.id === activeId) || WEDDING_CEREMONIES[0];

  return (
    <section
      ref={sectionRef}
      id="wedding-ceremonies"
      className="py-12 md:py-16 lg:py-24 bg-surface-container-lowest border-t border-outline-variant/20 px-margin-mobile md:px-margin-desktop"
    >
      {/* Shared normalized SVG clipPath for Mughal Jharokha scalloped arch */}
      <svg
        aria-hidden="true"
        className="absolute w-0 h-0 pointer-events-none overflow-hidden"
      >
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path d="M 0.0467 0.99 L 0.0467 0.355 Q 0.0467 0.285, 0.1267 0.26 Q 0.1333 0.195, 0.2333 0.185 Q 0.2533 0.13, 0.36 0.125 C 0.42 0.105, 0.4733 0.06, 0.5 0.025 C 0.5267 0.06, 0.58 0.105, 0.64 0.125 Q 0.7467 0.13, 0.7667 0.185 Q 0.8667 0.195, 0.8733 0.26 Q 0.9533 0.285, 0.9533 0.355 L 0.9533 0.99 Z" />
          </clipPath>
        </defs>
      </svg>

      <div className="max-w-container-max mx-auto">
        {/* Editorial Heading */}
        <div className="text-center max-w-2xl mx-auto mb-10 md:mb-14">
          <span className="font-label-md text-[10px] md:text-xs uppercase tracking-[0.25em] text-[#8B6A32] block mb-2.5">
            The Trousseau Architecture
          </span>
          <h2 className="font-headline-md md:font-headline-lg text-2xl md:text-headline-lg text-on-surface leading-tight">
            Draped for Every Wedding Ritual
          </h2>
          <p className="font-body-md text-xs md:text-sm text-on-surface-variant mt-3 leading-relaxed">
            Select a ceremony to explore curated silk weaves, colour palettes, and draping guidance tailored to every celebration.
          </p>
        </div>

        {/* 5 Mughal Jharokha Scalloped Arch Cards */}
        <div
          role="tablist"
          aria-label="Wedding ceremony collections"
          className="flex lg:grid lg:grid-cols-5 gap-4 md:gap-6 overflow-x-auto lg:overflow-visible snap-x snap-mandatory pb-4 lg:pb-0 -mx-2 px-2 lg:mx-0 lg:px-0"
        >
          {WEDDING_CEREMONIES.map((ceremony, idx) => {
            const isActive = ceremony.id === activeId;
            return (
              <button
                key={ceremony.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls="wedding-ceremony-details"
                onClick={() => handleSelectCeremony(ceremony.id)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                data-visible={isVisible ? "true" : "false"}
                style={{
                  transitionDelay: isVisible ? `${STAGGER_DELAYS_MS[idx]}ms` : "0ms",
                }}
                className="jharokha-card group relative flex-shrink-0 w-[64vw] sm:w-[40vw] lg:w-auto snap-center text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B8860B] focus-visible:ring-offset-4 rounded-lg cursor-pointer select-none"
              >
                <div className="relative w-full aspect-[3/4]">
                  {/* Clipped Photo Container */}
                  <div
                    className="w-full h-full overflow-hidden bg-surface-container"
                    style={{ clipPath: `url(#${clipId})` }}
                  >
                    <Image
                      src={ceremony.image}
                      alt={ceremony.alt}
                      width={864}
                      height={1152}
                      sizes="(min-width: 1024px) 20vw, (min-width: 640px) 40vw, 64vw"
                      className="jharokha-photo w-full h-full object-cover object-top"
                    />
                    {/* Warm bottom contrast scrim for crisp white typography */}
                    <div
                      className="absolute inset-x-0 bottom-0 h-[44%] pointer-events-none"
                      style={{
                        background:
                          "linear-gradient(to top, rgba(22, 13, 8, 0.84) 0%, rgba(22, 13, 8, 0.42) 55%, transparent 100%)",
                      }}
                    />
                  </div>

                  {/* Double-line Scalloped Gold Jharokha Frame */}
                  <svg
                    viewBox="0 0 300 400"
                    fill="none"
                    aria-hidden="true"
                    className={`jharokha-arch-frame absolute inset-0 w-full h-full pointer-events-none ${
                      isActive ? "opacity-100" : "opacity-80"
                    }`}
                  >
                    <path
                      d={OUTER_ARCH_PATH}
                      stroke={isActive ? "#8B6A32" : "#C5A059"}
                      strokeWidth={isActive ? "1.6" : "1.15"}
                    />
                    <path
                      d={INNER_ARCH_PATH}
                      stroke={isActive ? "#B8860B" : "#D6B779"}
                      strokeWidth={isActive ? "1.8" : "1.2"}
                    />
                  </svg>

                  {/* Ceremony Title Overlay */}
                  <div className="absolute inset-x-4 bottom-4 md:bottom-5 text-center pointer-events-none">
                    <span className="block font-headline-md text-base md:text-lg text-white tracking-wide drop-shadow-sm">
                      {ceremony.title}
                    </span>
                    <span
                      className={`mt-1.5 inline-block w-8 h-[2px] rounded-full origin-center transition-[transform,opacity] duration-200 ease-out ${
                        isActive
                          ? "scale-x-100 bg-[#E8C574] opacity-100"
                          : "scale-x-[0.38] bg-white/60 opacity-70"
                      }`}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Interactive Wedding Ritual & Styling Details Panel */}
        <div
          id="wedding-ceremony-details"
          role="tabpanel"
          aria-live="polite"
          data-transitioning={isTransitioning ? "true" : "false"}
          className="ceremony-detail-panel mt-8 md:mt-10 bg-surface-container-low rounded-2xl border border-outline-variant/30 p-6 md:p-8 lg:p-10 shadow-xs"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            {/* Left: Ceremony Summary & Palette */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-lowest border border-[#C5A059]/40 font-label-md text-[10px] uppercase tracking-[0.2em] text-[#7A5923]">
                  <span className="material-symbols-outlined text-xs">auto_awesome</span>
                  {activeCeremony.ritualTag}
                </span>
                <span className="font-caption text-[11px] uppercase tracking-widest text-on-surface-variant">
                  {activeCeremony.occasionTiming}
                </span>
              </div>

              <h3 className="font-headline-md md:font-headline-lg text-2xl md:text-3xl text-on-surface">
                {activeCeremony.title}
              </h3>

              <p className="font-body-md text-sm text-on-surface-variant leading-relaxed">
                {activeCeremony.details}
              </p>

              {/* Recommended Weaves + Color Palette */}
              <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="font-label-md text-[10px] uppercase tracking-widest text-on-surface-variant block mb-2">
                    Signature Weaves
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {activeCeremony.weaves.map((weave) => (
                      <span
                        key={weave}
                        className="px-2.5 py-1 rounded bg-surface-container-lowest border border-outline-variant/30 text-xs font-medium text-on-surface"
                      >
                        {weave}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="font-label-md text-[10px] uppercase tracking-widest text-on-surface-variant block mb-2">
                    Curated Colour Story
                  </span>
                  <div className="flex flex-wrap items-center gap-3">
                    {activeCeremony.palette.map((shade) => (
                      <div key={shade.name} className="inline-flex items-center gap-1.5">
                        <span
                          className="w-4 h-4 rounded-full border border-black/15 shadow-xs flex-shrink-0"
                          style={{ backgroundColor: shade.hex }}
                          aria-hidden="true"
                        />
                        <span className="text-xs text-on-surface">{shade.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Styling Guidance & Action CTAs */}
            <div className="lg:col-span-5 bg-surface-container-lowest rounded-xl border border-outline-variant/25 p-5 md:p-6 space-y-4">
              <div>
                <span className="font-label-md text-[10px] uppercase tracking-widest text-[#7A5923] block mb-1.5">
                  Bridal Draping & Styling Note
                </span>
                <p className="font-body-md text-xs md:text-sm text-on-surface-variant leading-relaxed">
                  {activeCeremony.stylingNote}
                </p>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <Link
                  href={`/products?event=${encodeURIComponent(activeCeremony.shortTitle)}`}
                  className="press-cta inline-flex items-center justify-center gap-2 px-5 py-3 bg-primary text-on-primary font-label-md text-xs uppercase tracking-widest rounded-lg hover:bg-tertiary-container text-center flex-1"
                >
                  <span>Shop {activeCeremony.shortTitle} Edit</span>
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </Link>
                <Link
                  href="/contact"
                  className="press-cta inline-flex items-center justify-center px-4 py-3 border border-outline-variant/60 text-on-surface font-label-md text-xs uppercase tracking-widest rounded-lg hover:border-primary text-center"
                >
                  Book Trial
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
