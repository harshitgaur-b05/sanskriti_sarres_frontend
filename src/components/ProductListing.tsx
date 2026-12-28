"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import GiftQuoteForm from "@/components/GiftQuoteForm";
import { toItem, track } from "@/lib/analytics";
import ProductCard, { ProductCardSkeleton, type CardProduct } from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import {
  SAREE_COLORS,
  NO_FILTERS,
  applyFilters,
  colorFamilies,
  discountPercent,
  filtersFromQuery,
  filtersToQuery,
  normalize,
  uniqueOptions,
  type Filters,
  type FilterableProduct,
} from "@/lib/productFilters";
import { productTypeOf } from "@/lib/productTags";

type Product = CardProduct & FilterableProduct;

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

const PRICE_PRESETS = [
  { label: "Under ₹10k", min: null, max: 10000 },
  { label: "₹10k–₹25k", min: 10000, max: 25000 },
  { label: "₹25k–₹50k", min: 25000, max: 50000 },
  { label: "₹50k+", min: 50000, max: null },
];

const DISCOUNT_TIERS = [10, 20, 30, 40, 50];

function formatINR(n: number) {
  return "₹" + n.toLocaleString("en-IN");
}

function priceLabel(min: number | null, max: number | null) {
  if (min !== null && max !== null) return `${formatINR(Math.min(min, max))} – ${formatINR(Math.max(min, max))}`;
  return min !== null ? `Above ${formatINR(min)}` : `Under ${formatINR(max!)}`;
}

const toggle = (list: string[], value: string) =>
  list.some((v) => normalize(v) === normalize(value))
    ? list.filter((v) => normalize(v) !== normalize(value))
    : [...list, value];

// Typing is never blocked; the range applies on Enter or when the field loses focus.
function PriceInput({ label, value, onCommit }: { label: string; value: number | null; onCommit: (v: number | null) => void }) {
  const commit = (input: HTMLInputElement) => {
    const next = input.value === "" ? null : Math.max(0, Math.round(Number(input.value)));
    if (next !== value) onCommit(next);
  };
  return (
    <label className="flex flex-1 min-w-0 items-center gap-1 bg-surface-container px-2 py-1.5 rounded border border-outline-variant/30 focus-within:border-primary transition-colors">
      <span className="text-on-surface-variant text-[11px]">₹</span>
      <input
        key={value ?? "empty"}
        type="number"
        inputMode="numeric"
        min={0}
        defaultValue={value ?? ""}
        placeholder={label}
        aria-label={`${label} price`}
        onBlur={(e) => commit(e.target)}
        onKeyDown={(e) => e.key === "Enter" && commit(e.currentTarget)}
        className="w-full bg-transparent text-base md:text-xs text-on-surface focus:outline-none"
      />
    </label>
  );
}

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="border-b border-outline-variant/20 pb-5 mb-5 last:border-0 last:mb-0 last:pb-0">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex items-center justify-between w-full mb-3 group"
      >
        <span className="font-label-md text-[10px] uppercase tracking-[0.2em] text-on-surface group-hover:text-primary transition-colors">{title}</span>
        <span aria-hidden="true" className={`material-symbols-outlined text-sm text-on-surface-variant transition-transform duration-200 ${open ? "rotate-180" : ""}`}>
          expand_more
        </span>
      </button>
      {open && children}
    </div>
  );
}

function CheckRow({ label, count, checked, onChange }: { label: string; count: number; checked: boolean; onChange: () => void }) {
  return (
    <label className="flex items-center gap-2.5 py-1 cursor-pointer text-xs text-on-surface-variant hover:text-on-surface">
      <input type="checkbox" checked={checked} onChange={onChange} className="h-3.5 w-3.5 accent-black cursor-pointer" />
      <span className={`capitalize ${checked ? "text-on-surface font-semibold" : ""}`}>{label}</span>
      <span className="ml-auto text-[10px]">{count}</span>
    </label>
  );
}

function ProductGridSkeleton() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6">
      {Array.from({ length: 6 }, (_, i) => <ProductCardSkeleton key={i} />)}
    </div>
  );
}

function ProductListing({ initialProducts }: { initialProducts: Product[] }) {
  const searchParams = useSearchParams();
  const filters = filtersFromQuery(searchParams.toString());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(initialProducts.length ? "ready" : "loading");
  const requestId = useRef(0);

  // The URL is the single source of truth for filters.
  const setFilters = (patch: Partial<Filters>) => {
    const query = filtersToQuery({ ...filtersFromQuery(window.location.search), ...patch });
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  };
  const clearAll = () => setFilters({ ...NO_FILTERS, sort: filters.sort });

  const load = useCallback(() => {
    const id = ++requestId.current;
    fetch(`${BACKEND_URL}/api/products`, { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (id !== requestId.current) return;
        if (!Array.isArray(data)) throw new Error("Unexpected response");
        setProducts(data);
        setStatus("ready");
      })
      .catch(() => {
        // Keep showing the products we already have if only the refresh failed.
        if (id === requestId.current) setStatus((s) => (s === "ready" ? s : "error"));
      });
  }, []);

  useEffect(() => load(), [load]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawerOpen(false);
    window.addEventListener("keydown", onKey);
    // The drawer is hidden from lg up, so unfolding or rotating must also release the scroll lock.
    const wide = window.matchMedia("(min-width: 1024px)");
    const onWide = () => wide.matches && setDrawerOpen(false);
    wide.addEventListener("change", onWide);
    document.body.style.overflow = "hidden";
    return () => {
      wide.removeEventListener("change", onWide);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  const filtered = applyFilters(products, filters);

  // Once when the list appears, and once per new search. Not on every filter click.
  useEffect(() => {
    if (status !== "ready") return;
    if (filters.q) track("search", { search_term: filters.q });
    if (filtered.length) {
      track("view_item_list", { item_list_name: "Products", items: filtered.slice(0, 20).map((x) => toItem(x)) });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, filters.q]);
  const has = (list: string[], value: string) => list.some((v) => normalize(v) === normalize(value));

  // Only offer options that lead to at least one saree (or are already selected).
  const categories = uniqueOptions([...products.map((p) => p.category), ...filters.categories]);
  const occasions = uniqueOptions([...products.map((p) => p.occasion), ...filters.occasions]);
  const types = uniqueOptions([...products.map(productTypeOf), ...filters.types]);
  const events = uniqueOptions([...products.flatMap((p) => p.weddingEvents ?? []), ...filters.events]);
  const eventCount = (event: string) => products.filter((p) => has(p.weddingEvents ?? [], event)).length;
  // Set when the shopper arrives from a homepage wedding card.
  const singleEvent = filters.events.length === 1 ? filters.events[0] : null;
  const title = filters.gift ? "Gifting Edit" : singleEvent ? `${singleEvent} Edit` : types.some((t) => t !== "Saree") ? "Our Collection" : "All Sarees";
  const colorCount = (name: string) => products.filter((p) => p.colors?.some((c) => colorFamilies(c).includes(name))).length;
  const colors = SAREE_COLORS.filter((c) => filters.colors.includes(c.name) || colorCount(c.name) > 0);
  const tiers = DISCOUNT_TIERS.filter((t) => filters.discount === t || products.some((p) => discountPercent(p) >= t));

  // A shopper arriving from a homepage tile for something not stocked yet.
  const stocked = applyFilters([...products], { ...NO_FILTERS, types: filters.types, q: filters.q }).length > 0;
  const giftCount = products.filter((p) => p.isGift).length;
  const comingSoon =
    filters.gift && giftCount === 0
      ? "gifting edit"
      : singleEvent && eventCount(singleEvent) === 0
      ? `${singleEvent} edit`
      : !stocked && (filters.q || filters.types.length)
        ? `${filters.q || filters.types[0]} collection`
        : null;

  const chips = [
    ...(filters.q ? [{ label: filters.q, remove: () => setFilters({ q: "" }) }] : []),
    ...filters.types.map((v) => ({ label: v, remove: () => setFilters({ types: toggle(filters.types, v) }) })),
    ...filters.events.map((v) => ({ label: v, remove: () => setFilters({ events: toggle(filters.events, v) }) })),
    ...(filters.gift ? [{ label: "Gifting", remove: () => setFilters({ gift: false }) }] : []),
    ...filters.categories.map((v) => ({ label: v, remove: () => setFilters({ categories: toggle(filters.categories, v) }) })),
    ...filters.occasions.map((v) => ({ label: v, remove: () => setFilters({ occasions: toggle(filters.occasions, v) }) })),
    ...filters.colors.map((v) => ({ label: v, remove: () => setFilters({ colors: toggle(filters.colors, v) }) })),
    ...(filters.discount !== null ? [{ label: `${filters.discount}%+ Off`, remove: () => setFilters({ discount: null }) }] : []),
    ...(filters.min !== null || filters.max !== null
      ? [{ label: priceLabel(filters.min, filters.max), remove: () => setFilters({ min: null, max: null }) }]
      : []),
  ];

  const renderFilters = () => (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-label-md text-[11px] uppercase tracking-[0.25em] text-on-surface">Filters</h2>
        {chips.length > 0 && (
          <button type="button" onClick={clearAll} className="font-label-md text-[10px] uppercase tracking-wider text-on-tertiary-container hover:underline">
            Clear all
          </button>
        )}
      </div>

      {(types.length > 1 || filters.types.length > 0) && (
        <FilterSection title="Product Type">
          {types.map((type) => (
            <CheckRow
              key={type}
              label={type}
              count={products.filter((p) => normalize(productTypeOf(p)) === normalize(type)).length}
              checked={has(filters.types, type)}
              onChange={() => setFilters({ types: toggle(filters.types, type) })}
            />
          ))}
        </FilterSection>
      )}

      {(giftCount > 0 || filters.gift) && (
        <FilterSection title="Gifting">
          <CheckRow label="Good for gifting" count={giftCount} checked={filters.gift} onChange={() => setFilters({ gift: !filters.gift })} />
        </FilterSection>
      )}

      {events.length > 0 && (
        <FilterSection title="Wedding Event">
          {events.map((event) => (
            <CheckRow
              key={event}
              label={event}
              count={eventCount(event)}
              checked={has(filters.events, event)}
              onChange={() => setFilters({ events: toggle(filters.events, event) })}
            />
          ))}
        </FilterSection>
      )}

      {categories.length > 0 && (
        <FilterSection title="Category">
          {categories.map((cat) => (
            <CheckRow
              key={cat}
              label={cat}
              count={products.filter((p) => normalize(p.category) === normalize(cat)).length}
              checked={has(filters.categories, cat)}
              onChange={() => setFilters({ categories: toggle(filters.categories, cat) })}
            />
          ))}
        </FilterSection>
      )}

      {occasions.length > 0 && (
        <FilterSection title="Occasion">
          {occasions.map((occ) => (
            <CheckRow
              key={occ}
              label={occ}
              count={products.filter((p) => normalize(p.occasion) === normalize(occ)).length}
              checked={has(filters.occasions, occ)}
              onChange={() => setFilters({ occasions: toggle(filters.occasions, occ) })}
            />
          ))}
        </FilterSection>
      )}

      <FilterSection title="Price Range">
        <div className="flex items-center gap-2">
          <PriceInput label="Min" value={filters.min} onCommit={(min) => setFilters({ min })} />
          <span className="text-on-surface-variant text-[10px]">-</span>
          <PriceInput label="Max" value={filters.max} onCommit={(max) => setFilters({ max })} />
        </div>
        <div className="flex flex-wrap gap-1.5 mt-3">
          {PRICE_PRESETS.map((preset) => {
            const active = filters.min === preset.min && filters.max === preset.max;
            return (
              <button
                key={preset.label}
                type="button"
                aria-pressed={active}
                onClick={() => setFilters(active ? { min: null, max: null } : { min: preset.min, max: preset.max })}
                className={`press text-[10px] font-label-md px-2.5 py-1.5 border ${
                  active ? "bg-primary text-on-primary border-primary" : "border-outline-variant text-on-surface-variant hover:border-on-surface hover:text-on-surface"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </FilterSection>

      {tiers.length > 0 && (
        <FilterSection title="Discount">
          {tiers.map((tier) => (
            <CheckRow
              key={tier}
              label={`${tier}% or more`}
              count={products.filter((p) => discountPercent(p) >= tier).length}
              checked={filters.discount === tier}
              onChange={() => setFilters({ discount: filters.discount === tier ? null : tier })}
            />
          ))}
        </FilterSection>
      )}

      {colors.length > 0 && (
        <FilterSection title="Color">
          <div className="grid grid-cols-4 gap-2">
            {colors.map((color) => {
              const selected = filters.colors.includes(color.name);
              return (
                <button
                  key={color.name}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setFilters({ colors: toggle(filters.colors, color.name) })}
                  className="press flex flex-col items-center gap-1"
                >
                  <span
                    className={`w-7 h-7 rounded-full border-2 ${selected ? "border-primary ring-2 ring-primary ring-offset-2" : "border-outline-variant/40"}`}
                    style={{ backgroundColor: color.hex }}
                  />
                  <span className={`font-label-md text-[9px] ${selected ? "text-on-surface font-semibold" : "text-on-surface-variant"}`}>{color.name}</span>
                </button>
              );
            })}
          </div>
        </FilterSection>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-surface">
      <div className="bg-surface-container-lowest border-b border-outline-variant/20">
        <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-8 md:py-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="font-label-md text-[10px] uppercase tracking-[0.25em] text-on-surface-variant">Sankriti Archives</span>
              <h1 className="font-headline-md md:font-headline-lg text-3xl md:text-headline-lg text-on-surface mt-1 leading-none">{title}</h1>
              <p aria-live="polite" className="font-body-md text-xs text-on-surface-variant mt-1.5 min-h-4">
                {status === "ready" && `${filtered.length} ${filtered.length === 1 ? "piece" : "pieces"}`}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="press lg:hidden flex items-center gap-1.5 px-4 py-2 border border-outline-variant text-on-surface text-xs font-label-md uppercase tracking-wider"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-sm">tune</span>
                Filters
                {chips.length > 0 && (
                  <span className="bg-primary text-on-primary rounded-full w-4 h-4 text-[9px] flex items-center justify-center">{chips.length}</span>
                )}
              </button>
              <label className="flex items-center gap-2">
                <span className="font-label-md text-[10px] uppercase tracking-wider text-on-surface-variant">Sort</span>
                <select
                  value={filters.sort}
                  onChange={(e) => setFilters({ sort: e.target.value })}
                  className="border border-outline-variant bg-surface-container-lowest text-on-surface text-xs font-label-md px-3 py-2 cursor-pointer"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name">Name A–Z</option>
                </select>
              </label>
            </div>
          </div>

          {chips.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-outline-variant/20">
              {chips.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={chip.remove}
                  aria-label={`Remove filter ${chip.label}`}
                  className="press inline-flex items-center gap-1 px-2.5 py-1.5 bg-primary text-on-primary text-[10px] font-label-md uppercase tracking-wider"
                >
                  {chip.label}
                  <span aria-hidden="true" className="material-symbols-outlined text-xs">close</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile filter drawer: always mounted so it can slide both ways */}
      <div className="lg:hidden">
        <div
          aria-hidden="true"
          onClick={() => setDrawerOpen(false)}
          className={`fixed inset-0 z-[60] bg-black/40 transition-opacity duration-200 ease-out ${drawerOpen ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        />
        <div
          inert={!drawerOpen}
          aria-label="Filters"
          className={`fixed top-0 right-0 z-[70] w-80 max-w-full h-full flex flex-col bg-surface-container-lowest shadow-2xl transition-transform duration-[400ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none ${
            drawerOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex-1 overflow-y-auto p-6">{renderFilters()}</div>
          <div className="p-4 border-t border-outline-variant/30">
            <button type="button" onClick={() => setDrawerOpen(false)} className="press w-full py-3 bg-primary text-on-primary font-label-md text-xs uppercase tracking-widest">
              View {filtered.length} {filtered.length === 1 ? "Result" : "Results"}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-8 md:py-10">
        <div className="flex gap-8 lg:gap-12">
          <aside className="hidden lg:block w-56 flex-shrink-0">
            <div className="sticky top-24">{renderFilters()}</div>
          </aside>

          <div className="flex-1 min-w-0">
            {filters.gift && <GiftQuoteForm />}
            {status === "loading" ? (
              <ProductGridSkeleton />
            ) : status === "error" ? (
              <div className="text-center py-24">
                <p className="font-headline-md text-lg text-on-surface mb-2">We couldn&apos;t load the sarees</p>
                <p className="text-sm text-on-surface-variant mb-6">Please check your connection and try again.</p>
                <button
                  type="button"
                  onClick={() => { setStatus("loading"); load(); }}
                  className="press px-6 py-3 bg-primary text-on-primary text-xs font-label-md uppercase tracking-widest"
                >
                  Try Again
                </button>
              </div>
            ) : comingSoon ? (
              <div className="text-center py-24">
                <p className="font-headline-md text-lg text-on-surface mb-2">Our {comingSoon} is coming soon</p>
                <p className="text-sm text-on-surface-variant mb-6">Contact us and we&apos;ll help you choose from our store.</p>
                <div className="flex flex-wrap justify-center gap-3">
                  <Link href="/contact" className="press px-6 py-3 bg-primary text-on-primary text-xs font-label-md uppercase tracking-widest">
                    Contact Us
                  </Link>
                  <button type="button" onClick={clearAll} className="press px-6 py-3 border border-outline-variant text-on-surface text-xs font-label-md uppercase tracking-widest">
                    View All
                  </button>
                </div>
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-24">
                <span aria-hidden="true" className="material-symbols-outlined text-5xl text-on-surface-variant mb-4">search_off</span>
                <p className="font-headline-md text-lg text-on-surface mb-2">Nothing found</p>
                <p className="text-sm text-on-surface-variant mb-6">Try adjusting your filters</p>
                <button type="button" onClick={clearAll} className="press px-6 py-3 bg-primary text-on-primary text-xs font-label-md uppercase tracking-widest">
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6">
                {filtered.map((product, i) => (
                  <Reveal key={product._id || product.id} delay={(i % 3) * 50}>
                    <ProductCard product={product} />
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage({ initialProducts }: { initialProducts: Product[] }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen max-w-container-max mx-auto w-full px-margin-mobile md:px-margin-desktop py-10">
          <ProductGridSkeleton />
        </div>
      }
    >
      <ProductListing initialProducts={initialProducts} />
    </Suspense>
  );
}
