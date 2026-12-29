"use client";

import { useState } from "react";
import ProductCard from "@/components/ProductCard";
import type { CatalogProduct } from "@/lib/catalog";

const PRICES = [500, 800, 1000, 1500, 2000, 3000, 5000];

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`press-cta shrink-0 min-h-11 rounded-full border px-4 text-xs font-semibold cursor-pointer ${on ? "border-[#8B1A1A] bg-[#8B1A1A] text-white" : "border-outline-variant bg-white text-on-surface"}`}
    >
      {children}
    </button>
  );
}

/** Price and category filters over the gift pieces. */
export default function GiftingShop({ products }: { products: CatalogProduct[] }) {
  const [max, setMax] = useState<number | null>(null);
  const [category, setCategory] = useState("");
  // Higher limits appear by themselves once there are gifts priced that high
  const highest = Math.max(0, ...products.map((p) => Number(p.price) || 0));
  const limits = PRICES.filter((_, i) => i < 3 || highest > PRICES[i - 1]);
  const categories = [...new Set(products.map((p) => p.category).filter(Boolean))].sort();
  const shown = products.filter((p) => (!category || p.category === category) && (max === null || (Number(p.price) > 0 && Number(p.price) <= max)));
  // One row that scrolls sideways on a phone
  const row = "flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:justify-center [scrollbar-width:none]";

  return (
    <section aria-label="Gifts" className="max-w-container-max w-full mx-auto px-margin-mobile md:px-margin-desktop pb-16">
      <div className="space-y-2 mb-6">
        <div role="group" aria-label="Filter by price" className={row}>
          <Chip on={max === null} onClick={() => setMax(null)}>All prices</Chip>
          {limits.map((p) => <Chip key={p} on={max === p} onClick={() => setMax(p)}>Under ₹{p.toLocaleString("en-IN")}</Chip>)}
        </div>
        {categories.length > 1 && (
          <div role="group" aria-label="Filter by category" className={row}>
            <Chip on={!category} onClick={() => setCategory("")}>All categories</Chip>
            {categories.map((c) => <Chip key={c} on={category === c} onClick={() => setCategory(c)}>{c}</Chip>)}
          </div>
        )}
      </div>

      <p role="status" className="text-xs text-on-surface-variant text-center mb-4">{shown.length} {shown.length === 1 ? "gift" : "gifts"}</p>
      {shown.length ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6">
          {shown.map((p) => <ProductCard key={p._id || p.id} product={p} />)}
        </div>
      ) : (
        <p className="text-center text-sm text-on-surface-variant py-10">
          No gifts match yet.{" "}
          <button type="button" onClick={() => { setMax(null); setCategory(""); }} className="underline text-primary cursor-pointer">Show all gifts</button>
        </p>
      )}
    </section>
  );
}
