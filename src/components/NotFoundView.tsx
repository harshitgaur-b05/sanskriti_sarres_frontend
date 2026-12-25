import Image from "next/image";
import Link from "next/link";

const LINKS = [
  { href: "/products?type=Saree", label: "Sarees" },
  { href: "/products?type=Lehenga", label: "Lehengas" },
  { href: "/about", label: "Our Shop" },
  { href: "/contact", label: "Contact Us" },
];

/** A strip of temple-border triangles, like the edge of a silk saree. */
function SareeBorder({ flip = false }: { flip?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`h-7 w-full shrink-0 border-t-[6px] border-[#C8960C] bg-[#8B1A1A] ${flip ? "rotate-180" : ""}`}
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24'%3E%3Cpath d='M0 22 12 4l12 18v2H0z' fill='%23fff8f4'/%3E%3Ccircle cx='12' cy='16' r='2' fill='%23C8960C'/%3E%3C/svg%3E\")",
        backgroundPosition: "center bottom -1px",
        backgroundRepeat: "repeat-x",
      }}
    />
  );
}

export default function NotFoundView() {
  return (
    <div className="flex-1 flex flex-col bg-surface">
      <SareeBorder />
      <div className="flex-1 flex flex-col items-center justify-center text-center px-margin-mobile py-14 md:py-20">
        <p aria-hidden="true" className="flex items-center justify-center gap-2 md:gap-5 font-headline-lg lining-nums text-[#8B1A1A] leading-none text-[112px] md:text-[208px]">
          <span>4</span>
          <Image src="/icon.png" alt="" width={192} height={192} priority className="w-24 h-24 md:w-44 md:h-44" />
          <span>4</span>
        </p>
        <h1 className="font-headline-md text-2xl md:text-4xl text-on-surface mt-8 mb-3 text-balance">This page has slipped out of its pleats</h1>
        <p className="font-body-md text-sm md:text-base text-on-surface-variant max-w-md leading-relaxed text-balance">
          The page may have moved, or the piece is no longer available. The rest of our collection is still here.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 mt-8 w-full sm:w-auto">
          <Link href="/products" className="press px-8 py-4 bg-[#8B1A1A] hover:bg-[#6B1414] text-white text-xs font-semibold uppercase tracking-widest">
            Shop the Collection
          </Link>
          <Link href="/" className="press px-8 py-4 border border-on-surface text-on-surface text-xs font-semibold uppercase tracking-widest hover:bg-surface-container">
            Go to Homepage
          </Link>
        </div>
        <nav aria-label="Helpful links" className="flex flex-wrap justify-center gap-x-7 gap-y-3 mt-10 text-sm text-on-surface-variant">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="underline underline-offset-4 decoration-[#C8960C] hover:text-[#8B1A1A]">
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
      <SareeBorder flip />
    </div>
  );
}
