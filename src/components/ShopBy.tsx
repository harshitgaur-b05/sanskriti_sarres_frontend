import Link from "next/link";

const LINKS = [
  ["Lehengas", "/products?type=Lehenga"],
  ["Gifting", "/products?gift=1"],
  ["Under ₹500", "/products?max=500"],
  ["Under ₹800", "/products?max=800"],
];

/** Shortcuts to the listing, shown under each product. */
export default function ShopBy() {
  return (
    <nav aria-label="Shop by category" className="mt-12 border-t border-outline-variant/30 pt-8">
      <h2 className="font-headline-md text-xl text-on-surface mb-4">Shop by category</h2>
      <ul className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {LINKS.map(([label, href]) => (
          <li key={href}>
            <Link href={href} className="press flex items-center justify-center rounded-lg border border-outline-variant/40 bg-surface-container-low py-6 px-3 text-center font-headline-md text-base text-on-surface hover:border-primary hover:text-primary">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
