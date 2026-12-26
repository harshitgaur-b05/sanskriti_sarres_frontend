/** The homepage category tiles and promo cards: built-in content, and media helpers. */
import { optimizeImage } from "./image";
import { applyFilters, filtersFromQuery, type FilterableProduct } from "./productFilters";

export interface HomeCategory {
  title: string;
  targetUrl: string;
  mediaUrl: string;
}

export interface HomePromo {
  eyebrow: string;
  title: string;
  text: string;
  buttonLabel: string;
  targetUrl: string;
  mediaUrl: string;
}

export interface HomeSections {
  categories: HomeCategory[];
  promos: HomePromo[];
}

export const DEFAULT_CATEGORIES: HomeCategory[] = [
  { title: "Lehengas", targetUrl: "/products?type=Lehenga", mediaUrl: "" },
  { title: "Bridal", targetUrl: "/products?q=bridal", mediaUrl: "/wedding/reception.jpg" },
  { title: "Silk Sarees", targetUrl: "/products?type=Saree&q=silk", mediaUrl: "" },
  { title: "Banarasi Sarees", targetUrl: "/products?type=Saree&q=banarasi", mediaUrl: "" },
  { title: "Position Print", targetUrl: "/products?q=position+print", mediaUrl: "" },
  { title: "Suits", targetUrl: "/products?type=Suit", mediaUrl: "" },
  { title: "Under ₹10k Offers", targetUrl: "/products?max=10000", mediaUrl: "" },
];

export const DEFAULT_PROMOS: HomePromo[] = [
  {
    eyebrow: "Lehenga",
    title: "Lehengas for every celebration",
    text: "Festive and wedding lehengas from our Shahdara store.",
    buttonLabel: "Shop lehengas",
    targetUrl: "/products?type=Lehenga",
    mediaUrl: "",
  },
  {
    eyebrow: "Offer",
    title: "Flat 30%+ off",
    text: "Selected pieces at 30% off or more.",
    buttonLabel: "Shop the offer",
    targetUrl: "/products?discount=30",
    mediaUrl: "",
  },
  {
    eyebrow: "Silk",
    title: "Silk sarees at best price",
    text: "Banarasi, crush silk and more.",
    buttonLabel: "Explore silks",
    targetUrl: "/products?type=Saree&q=silk",
    mediaUrl: "",
  },
];

/** Anything the admin has not saved yet falls back to the built-in content. */
export const withDefaults = (saved?: Partial<HomeSections> | null): HomeSections => ({
  categories: saved?.categories?.length ? saved.categories : DEFAULT_CATEGORIES,
  promos: saved?.promos?.length ? saved.promos : DEFAULT_PROMOS,
});

export const isVideo = (url: string) => url.includes("/video/upload/") || /\.(mp4|webm|mov)(\?|$)/i.test(url);

export function videoSources(url: string, width: number) {
  if (!url.includes("res.cloudinary.com")) return { src: url, poster: undefined };
  const sized = url.replace("/video/upload/", `/video/upload/f_auto,q_auto,w_${width},c_limit/`);
  // Cloudinary returns the first frame when a video address is asked for as .jpg.
  const poster = url.replace("/video/upload/", `/video/upload/so_0,q_auto,w_${width},c_limit/`).replace(/\.\w+$/, ".jpg");
  return { src: sized, poster };
}

export const imageSource = (url: string, width: number) => optimizeImage(url, width);

type PhotoProduct = FilterableProduct & { image?: string };

/**
 * Gives every card without its own media a photo of a real product it links to,
 * avoiding repeats. Cards with no matching product stay empty.
 */
export function withProductPhotos<T extends { mediaUrl: string; targetUrl: string }>(cards: T[], products: PhotoProduct[]): T[] {
  const used = new Set(cards.map((c) => c.mediaUrl));
  return cards.map((card) => {
    if (card.mediaUrl) return card;
    const filters = filtersFromQuery(card.targetUrl.split("?")[1] ?? "");
    const photos = applyFilters([...products], filters).flatMap((p) => p.image || []);
    const mediaUrl = photos.find((url) => !used.has(url)) ?? photos[0] ?? "";
    used.add(mediaUrl);
    return { ...card, mediaUrl };
  });
}
