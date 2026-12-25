import { productTypeOf } from "./productTags";

interface ProductWithImages {
  name: string;
  slug: string;
  productType?: string;
  image?: string;
  images?: string[];
}

export const slugify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

export const isCloudinary = (url: string) => url.startsWith("https://res.cloudinary.com/");

/** The product's photos as stored; the first is the cover. */
export const storedImages = (p: ProductWithImages) => (p.images?.length ? p.images : p.image ? [p.image] : []);

/**
 * Readable photo addresses on our own domain, e.g. /product-images/crush-silk/crush-silk-saree-1.webp
 * Served by app/product-images. Photos hosted outside Cloudinary keep their original address.
 */
export function productImages(p: ProductWithImages): string[] {
  const folder = slugify(p.slug);
  const name = slugify(p.name);
  const type = slugify(productTypeOf(p));
  const hasType = name.includes(type) || (type === "saree" && /\bsari\b/.test(name));
  const file = [name, hasType ? "" : type].filter(Boolean).join("-");
  return storedImages(p).map((url, i) => (folder && isCloudinary(url) ? `/product-images/${folder}/${file}-${i + 1}.webp` : url));
}
