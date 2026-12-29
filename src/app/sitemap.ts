import type { MetadataRoute } from "next";
import { blogPath, getBlogs, getProducts, productPath } from "@/lib/catalog";
import { productImages } from "@/lib/productImages";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 300;

const STATIC_PATHS = ["/gifting", "/about", "/contact", "/faq", "/shipping-policy", "/refund-policy", "/privacy", "/terms"];

const latest = (items: { updatedAt?: string }[]) => items.map((i) => i.updatedAt).filter(Boolean).sort().at(-1);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, blogs] = await Promise.all([getProducts(), getBlogs()]);
  return [
    { url: absoluteUrl("/"), lastModified: latest(products) },
    { url: absoluteUrl("/products"), lastModified: latest(products) },
    ...products.map((p) => ({
      url: absoluteUrl(productPath(p)),
      lastModified: p.updatedAt,
      // Next.js does not escape image URLs, and a bare "&" would break the XML.
      images: productImages(p).map((url) => absoluteUrl(url).replace(/&(?!amp;)/g, "&amp;")),
    })),
    { url: absoluteUrl("/blog"), lastModified: latest(blogs) },
    ...blogs.map((b) => ({ url: absoluteUrl(blogPath(b)), lastModified: b.updatedAt })),
    ...STATIC_PATHS.map((path) => ({ url: absoluteUrl(path) })),
  ];
}
