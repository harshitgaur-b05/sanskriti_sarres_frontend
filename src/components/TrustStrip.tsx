import Link from "next/link";

// Every claim here mirrors the shop's own policy pages and checkout copy.
const POINTS = [
  { icon: "verified", title: "Secure Payment", text: "UPI, cards & net banking via Razorpay", href: "/terms" },
  { icon: "local_shipping", title: "Pan-India Delivery", text: "3–7 business days after dispatch. Courier extra", href: "/shipping-policy" },
  { icon: "check_circle", title: "Damage Covered", text: "Replacement or refund for wrong or damaged pieces", href: "/refund-policy" },
  { icon: "storefront", title: "Visit Our Store", text: "Main 100 Feet Rd, Shahdara, Delhi", href: "/contact" },
];

export default function TrustStrip() {
  return (
    <ul className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-outline-variant/30 border-b border-outline-variant/30">
      {POINTS.map((point) => (
        <li key={point.title} className="bg-surface-container-lowest">
          <Link href={point.href} className="press flex h-full items-start lg:justify-center gap-2.5 px-3 py-3.5 md:py-4">
            <span className="material-symbols-outlined text-xl text-[#8B1A1A]" aria-hidden="true">{point.icon}</span>
            <span>
              <span className="block text-[11px] md:text-xs font-semibold uppercase tracking-wider text-on-surface">{point.title}</span>
              <span className="block text-[11px] leading-snug text-on-surface-variant">{point.text}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
