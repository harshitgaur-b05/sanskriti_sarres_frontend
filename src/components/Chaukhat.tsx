/**
 * The crown of a Rajasthani chaukhat: a cusped ivory arch on a wine wall, with gold linework.
 * All SVG and CSS, so the hero needs no image request.
 */
const ARCH = "M170 280V230Q152 190 190 172Q186 132 232 134Q238 100 286 112Q300 76 344 92Q370 72 400 36Q430 72 456 92Q500 76 514 112Q562 100 568 134Q614 132 610 172Q648 190 630 230V280";

const PETALS = [0, 45, 90, 135, 180, 225, 270, 315];

/** A carved lotus medallion for the corners above the arch. */
const Rosette = ({ className }: { className: string }) => (
  <svg viewBox="-50 -50 100 100" aria-hidden="true" className={`absolute text-[#d9b56d] ${className}`}>
    <g fill="none" stroke="currentColor" strokeWidth="0.8">
      <circle r="47" strokeDasharray="0.1 5" strokeLinecap="round" strokeWidth="2" />
      <circle r="41" />
      <circle r="38" />
      {PETALS.map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <path d="M0-10C11-18 10-28 0-37C-10-28-11-18 0-10Z" />
          <path d="M0-15C5-20 5-26 0-31C-5-26-5-20 0-15Z" />
          <path transform="rotate(22.5)" d="M0-16V-30" />
        </g>
      ))}
      <circle r="9" />
      <circle r="3" fill="currentColor" stroke="none" />
    </g>
  </svg>
);

/** A hanging lamp above a niche with a flowering plant, one on each side of the heading. */
const Niche = ({ className }: { className: string }) => (
  <svg viewBox="0 0 80 220" aria-hidden="true" className={`absolute bottom-3 hidden md:block w-20 lg:w-28 ${className}`}>
    <g fill="none" stroke="#a8823f" strokeWidth="1.2">
      <path d="M40 0V34" strokeDasharray="0.1 4" strokeLinecap="round" strokeWidth="2.4" />
      <path d="M28 50Q28 34 40 34Q52 34 52 50Z" fill="#d9b56d" />
      <path d="M32 50Q32 64 40 64Q48 64 48 50M36 41Q33 44 33 48" />
      <circle cx="40" cy="69" r="2.5" fill="#a8823f" />
    </g>
    <path d="M8 214V132Q4 116 18 112Q20 98 30 97Q34 88 40 82Q46 88 50 97Q60 98 62 112Q76 116 72 132V214Z" fill="#5c1420" stroke="#a8823f" strokeWidth="2" />
    <path d="M13 214V133Q10 120 22 117Q24 103 33 102Q36 95 40 90Q44 95 47 102Q56 103 58 117Q70 120 67 133V214" fill="none" stroke="#d9b56d" strokeWidth="0.8" />
    <g fill="none" stroke="#e6c885" strokeWidth="1.2">
      <path d="M28 194H52L47 208H33ZM31 199H49" />
      <path d="M40 194V134M40 176q-18-2-18-20q18 2 18 20q0-18 18-20q0 18-18 20M40 154q-13-2-13-15q13 2 13 15q0-13 13-15q0 13-13 15" />
      {PETALS.map((a) => <path key={a} transform={`rotate(${a} 40 126)`} d="M40 123q-5-4 0-10q5 6 0 10" />)}
      <circle cx="40" cy="126" r="3" fill="#e6c885" />
    </g>
    <path d="M2 215H78M5 219H75" stroke="#a8823f" strokeWidth="1.5" />
  </svg>
);

export default function Chaukhat({ from }: { from?: string }) {
  return (
    <div className="relative w-full h-[21rem] sm:h-96 lg:h-[27rem] overflow-hidden bg-[radial-gradient(ellipse_at_50%_0%,#7a1f2e,#3f0c15_75%)]">
      {/* Stretched to any width; the strokes keep their thickness */}
      <svg viewBox="160 20 480 260" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 w-full h-full [&_path]:[vector-effect:non-scaling-stroke]">
        <defs>
          <linearGradient id="chaukhat-gold" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#a8823f" />
            <stop offset="0.5" stopColor="#f0d79a" />
            <stop offset="1" stopColor="#a8823f" />
          </linearGradient>
          <radialGradient id="chaukhat-ivory" cx="0.5" cy="0.55" r="0.6">
            <stop offset="0" stopColor="#fffaf0" />
            <stop offset="1" stopColor="#f5e6c8" />
          </radialGradient>
        </defs>
        <path d={ARCH} fill="url(#chaukhat-ivory)" stroke="url(#chaukhat-gold)" strokeWidth="24" />
        <path d={ARCH} fill="none" stroke="#4d101b" strokeWidth="20" />
        <path d={ARCH} fill="none" stroke="url(#chaukhat-gold)" strokeWidth="10" />
        <path d={ARCH} fill="none" stroke="#fbf1da" strokeWidth="7" />
        <path d={ARCH} fill="none" stroke="#a8823f" strokeWidth="2" strokeDasharray="0.1 8" strokeLinecap="round" />
      </svg>
      {/* Small block-print dots across the inside */}
      <div aria-hidden="true" className="absolute inset-x-[5%] bottom-0 top-[58%] opacity-25 [background-image:radial-gradient(#b98a4a_1px,transparent_1px)] [background-size:18px_18px] [mask-image:linear-gradient(to_bottom,transparent,black)]" />
      <Rosette className="left-3 top-3 size-14 sm:size-24 lg:left-[8%] lg:size-32" />
      <Rosette className="right-3 top-3 size-14 sm:size-24 lg:right-[8%] lg:size-32" />
      <Niche className="left-[7%] lg:left-[10%]" />
      <Niche className="right-[7%] lg:right-[10%]" />
      {/* Finial, kept outside the SVG so it is not stretched */}
      <span aria-hidden="true" className="absolute left-1/2 top-[6%] size-3 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-[#f0d79a] ring-1 ring-[#f0d79a] ring-offset-2 ring-offset-[#4d101b]" />
      <div className="absolute inset-x-[10%] top-[30%] bottom-0 flex flex-col items-center justify-center text-center">
        <h1 className="max-w-2xl">
          <span className="block font-body-md text-[10px] sm:text-xs font-semibold uppercase tracking-[0.3em] text-[#8a6a2f] mb-2 sm:mb-3">Best price in India{from && ` · gifting from ${from}`}</span>
          <span className="block font-headline-lg text-2xl sm:text-4xl lg:text-5xl text-[#4d101b] leading-tight text-balance">Gifts wrapped in Indian heritage</span>
        </h1>
        <p className="mt-3 max-w-xl text-xs sm:text-sm text-on-surface-variant">Sarees for weddings, festivals and the people you love. Ordering many? Open a piece and enquire on WhatsApp.</p>
        {/* Thread and bead divider */}
        <span aria-hidden="true" className="mt-4 flex items-center gap-2 text-[#a8823f]">
          <span className="h-px w-14 bg-gradient-to-r from-transparent to-current sm:w-24" />
          <span className="size-1 rotate-45 bg-current" />
          <span className="size-2.5 rotate-45 border border-current" />
          <span className="size-1 rotate-45 bg-current" />
          <span className="h-px w-14 bg-gradient-to-l from-transparent to-current sm:w-24" />
        </span>
      </div>
      {/* Carved skirting along the foot of the doorway */}
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-2.5 border-t border-[#f0d79a] bg-[#a8823f] [background-image:radial-gradient(circle_at_50%_100%,#3f0c15_5px,transparent_6px)] [background-size:18px_100%]" />
    </div>
  );
}
