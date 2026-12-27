/**
 * Filtering for the product listing. Kept free of React so it can be tested alone.
 *
 * The admin panel saves preset colours as hex codes ("#5C1A1A") and custom ones
 * as free text ("mint green"), while shoppers filter by family name ("Maroon").
 */

import { productTypeOf } from "./productTags";

export const SAREE_COLORS = [
  { name: "Red", hex: "#C62828" },
  { name: "Maroon", hex: "#7B1C1C" },
  { name: "Pink", hex: "#E91E8C" },
  { name: "Rose", hex: "#F48FB1" },
  { name: "Orange", hex: "#E65100" },
  { name: "Gold", hex: "#B8860B" },
  { name: "Yellow", hex: "#F9A825" },
  { name: "Green", hex: "#2E7D32" },
  { name: "Teal", hex: "#00695C" },
  { name: "Blue", hex: "#1565C0" },
  { name: "Navy", hex: "#0D1B4E" },
  { name: "Purple", hex: "#6A1B9A" },
  { name: "Violet", hex: "#4527A0" },
  { name: "Cream", hex: "#F5F0E8" },
  { name: "White", hex: "#FAFAFA" },
  { name: "Black", hex: "#1A1A1A" },
];

// The admin panel's preset swatches.
const PRESET_FAMILIES: Record<string, string[]> = {
  "#9B1B30": ["Red"],
  "#5C1A1A": ["Maroon"],
  "#1B3A6B": ["Blue"],
  "#006B5E": ["Green"],
  "#1FB5AD": ["Teal"],
  "#2E7D32": ["Green"],
  "#E65100": ["Orange"],
  "#C8960C": ["Gold"],
  "#F5F0E8": ["Cream"],
  "#C89A2A": ["Yellow", "Gold"],
  "#D4687A": ["Rose", "Pink"],
  "#6B3FA0": ["Violet", "Purple"],
  "#C4562A": ["Orange"],
  "#0F7E7E": ["Teal"],
  "#1A237E": ["Navy", "Blue"],
  "#D4C5A9": ["Cream"],
  "#1A1A1A": ["Black"],
  "#F8F8F8": ["White"],
};

// Common words in custom colour names that are not family names themselves.
const WORD_FAMILIES: Record<string, string> = {
  wine: "Maroon",
  burgundy: "Maroon",
  mustard: "Yellow",
  peach: "Orange",
  rust: "Orange",
  olive: "Green",
  mint: "Green",
  emerald: "Green",
  turquoise: "Teal",
  firozi: "Teal",
  lavender: "Purple",
  mauve: "Purple",
  magenta: "Pink",
  golden: "Gold",
  ivory: "Cream",
  beige: "Cream",
};

function nearestFamily(hex: string): string {
  const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const target = rgb(hex);
  const distance = (h: string) => rgb(h).reduce((sum, v, i) => sum + (v - target[i]) ** 2, 0);
  return SAREE_COLORS.reduce((best, c) => (distance(c.hex) < distance(best.hex) ? c : best)).name;
}

/** Every filter family a stored colour value belongs to. */
export function colorFamilies(value: string): string[] {
  const text = value.trim();
  if (/^#[0-9a-f]{6}$/i.test(text)) {
    return PRESET_FAMILIES[text.toUpperCase()] ?? [nearestFamily(text)];
  }
  const words = text.toLowerCase().split(/[^a-z]+/);
  const found = words.flatMap((word) => {
    const direct = SAREE_COLORS.find((c) => c.name.toLowerCase() === word)?.name;
    return direct ?? WORD_FAMILIES[word] ?? [];
  });
  return [...new Set(found)];
}

export interface FilterableProduct {
  name: string;
  price: number;
  originalPrice?: number;
  category: string;
  quoteOnly?: boolean;
  craft?: string;
  occasion?: string;
  productType?: string;
  weddingEvents?: string[];
  isGift?: boolean;
  colors?: string[];
}

export interface Filters {
  categories: string[];
  occasions: string[];
  types: string[];
  events: string[];
  gift: boolean;
  colors: string[];
  discount: number | null;
  min: number | null;
  max: number | null;
  /** Words to find in the name, category or craft, e.g. "banarasi". */
  q: string;
  sort: string;
}

export const NO_FILTERS: Filters = {
  categories: [],
  occasions: [],
  types: [],
  events: [],
  gift: false,
  colors: [],
  discount: null,
  min: null,
  max: null,
  q: "",
  sort: "featured",
};

// "Silk", "silk " and "SILK" are one option.
export const normalize = (value: string | undefined) => (value ?? "").trim().replace(/\s+/g, " ").toLowerCase();

export function uniqueOptions(values: (string | undefined)[]): string[] {
  const seen = new Map<string, string>();
  for (const value of values) {
    const key = normalize(value);
    if (key && !seen.has(key)) seen.set(key, value!.trim().replace(/\s+/g, " "));
  }
  return [...seen.values()].sort((a, b) => a.localeCompare(b));
}

export function discountPercent(product: { price: number; originalPrice?: number }): number {
  const price = Number(product.price);
  const original = Number(product.originalPrice);
  return price > 0 && original > price ? Math.round(((original - price) / original) * 100) : 0;
}

export function applyFilters<T extends FilterableProduct>(products: T[], f: Filters): T[] {
  const categories = f.categories.map(normalize);
  const occasions = f.occasions.map(normalize);
  const types = f.types.map(normalize);
  const events = f.events.map(normalize);
  // A reversed range (min above max) is read the way the shopper meant it.
  const reversed = f.min !== null && f.max !== null && f.min > f.max;
  const min = reversed ? f.max : f.min;
  const max = reversed ? f.min : f.max;
  const words = normalize(f.q);

  const result = products.filter((p) => {
    const price = Number(p.price);
    return (
      (!words || normalize(`${p.name} ${p.category} ${p.craft ?? ""}`).includes(words)) &&
      (!categories.length || categories.includes(normalize(p.category))) &&
      (!occasions.length || occasions.includes(normalize(p.occasion))) &&
      (!types.length || types.includes(normalize(productTypeOf(p)))) &&
      (!f.gift || Boolean(p.isGift)) &&
      (!events.length || (p.weddingEvents ?? []).some((e) => events.includes(normalize(e)))) &&
      (!f.colors.length || (p.colors ?? []).some((c) => colorFamilies(c).some((x) => f.colors.includes(x)))) &&
      (f.discount === null || discountPercent(p) >= f.discount) &&
      // Pieces without a shown price match no price range
      ((min === null && max === null) || price > 0) &&
      (min === null || price >= min) &&
      (max === null || price <= max)
    );
  });

  // "Price on request" pieces go last in either direction
  if (f.sort === "price-asc") result.sort((a, b) => (Number(a.price) || Infinity) - (Number(b.price) || Infinity));
  else if (f.sort === "price-desc") result.sort((a, b) => Number(b.price) - Number(a.price));
  else if (f.sort === "name") result.sort((a, b) => a.name.localeCompare(b.name));
  return result;
}

/** Filters live in the URL so Back, refresh and shared links keep them. */
export function filtersFromQuery(query: string): Filters {
  const q = new URLSearchParams(query);
  const number = (key: string) => {
    const n = Number(q.get(key) || NaN);
    return Number.isFinite(n) && n >= 0 ? n : null;
  };
  return {
    categories: q.getAll("category"),
    occasions: q.getAll("occasion"),
    types: q.getAll("type"),
    events: q.getAll("event"),
    gift: q.get("gift") === "1",
    colors: q.getAll("color"),
    discount: number("discount"),
    min: number("min"),
    max: number("max"),
    q: q.get("q")?.trim() ?? "",
    sort: q.get("sort") || "featured",
  };
}

export function filtersToQuery(f: Filters): string {
  const q = new URLSearchParams();
  f.categories.forEach((v) => q.append("category", v));
  f.occasions.forEach((v) => q.append("occasion", v));
  f.types.forEach((v) => q.append("type", v));
  f.events.forEach((v) => q.append("event", v));
  if (f.gift) q.set("gift", "1");
  f.colors.forEach((v) => q.append("color", v));
  if (f.discount !== null) q.set("discount", String(f.discount));
  if (f.min !== null) q.set("min", String(f.min));
  if (f.max !== null) q.set("max", String(f.max));
  if (f.q) q.set("q", f.q);
  if (f.sort !== "featured") q.set("sort", f.sort);
  return q.toString();
}
