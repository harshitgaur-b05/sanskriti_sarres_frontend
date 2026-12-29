import { cache } from "react";
import type { HomeSections } from "./homeSections";
import type { BlogPost } from "./blog";

export type { BlogPost };

/** Server-side reads of the shop's data, so crawlers get real products in the HTML. */
const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

/** Seconds before pages, the sitemap and llms.txt pick up changes from the admin panel. */
const REFRESH_SECONDS = 300;

export interface CatalogProduct {
  _id?: string;
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  originalPrice?: number;
  quoteOnly?: boolean;
  stock?: number;
  image?: string;
  images?: string[];
  category: string;
  isBestSeller?: boolean;
  colors?: string[];
  similarPieces?: string[];
  sku?: string;
  occasion?: string;
  productType?: string;
  weddingEvents?: string[];
  isGift?: boolean;
  washCare?: string;
  sareeDimension?: string;
  blouseType?: string;
  blouseDimension?: string;
  kurtaDimension?: string;
  salwarDimension?: string;
  dupattaDimension?: string;
  craft?: string;
  createdAt?: string;
  updatedAt?: string;
}

const get = (path: string, tags?: string[]) =>
  fetch(`${BACKEND_URL}${path}`, {
    next: { revalidate: REFRESH_SECONDS, tags },
    signal: AbortSignal.timeout(15000),
  });

/**
 * On the live site a failed refresh throws, so Next.js keeps serving the last good page
 * instead of caching an empty one. Builds and local development carry on without the backend.
 */
async function getList<T>(path: string, tags?: string[]): Promise<T[]> {
  try {
    const res = await get(path, tags);
    if (!res.ok) throw new Error(`${path} returned ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data)) throw new Error(`${path} did not return a list`);
    return data;
  } catch (error) {
    if (process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build") throw error;
    console.warn("Backend unavailable:", path);
    return [];
  }
}

export const getProducts = cache(() => getList<CatalogProduct>("/api/products"));
export const getBlogs = cache(() => getList<BlogPost>("/api/blogs", ["blogs"]));

/** A published post, or null for a missing one or a draft. */
export const getBlog = cache(async (slug: string): Promise<BlogPost | null> => {
  const res = await get(`/api/blogs/${encodeURIComponent(slug)}`, ["blogs"]);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Blog request returned ${res.status}`);
  return res.json();
});

/** Never throws: the homepage has built-in sections to show when this is unavailable. */
export const getHomeSections = cache(async (): Promise<Partial<HomeSections> | null> => {
  try {
    const res = await get("/api/admin/home");
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
});

/** Returns null when the product does not exist; throws when the backend cannot be reached. */
export const getProduct = cache(async (idOrSlug: string): Promise<CatalogProduct | null> => {
  const res = await get(`/api/products/${encodeURIComponent(idOrSlug)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Product request returned ${res.status}`);
  return res.json();
});

/** Route params can arrive URL-encoded, and some product slugs contain spaces. */
export function decodeParam(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export const productPath = (p: CatalogProduct) => `/products/${encodeURIComponent(p.slug || p._id || p.id)}`;
export const blogPath = (b: BlogPost) => `/blog/${b.slug}`;
