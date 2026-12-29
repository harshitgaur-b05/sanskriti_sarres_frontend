import { blogPath, productPath, type BlogPost, type CatalogProduct } from "./catalog";
import { colorFamilies } from "./productFilters";
import { productImages } from "./productImages";
import { DIMENSION_LABELS, dimensionFields, productTypeOf } from "./productTags";
import { SITE, SITE_URL, absoluteUrl, clean } from "./site";

const STORE_ID = `${SITE_URL}/#store`;
const context = "https://schema.org";

export const storeSchema = {
  "@context": context,
  "@graph": [
    {
      "@type": "ClothingStore",
      "@id": STORE_ID,
      name: SITE.name,
      description: SITE.description,
      url: SITE_URL,
      logo: absoluteUrl("/logo_sanskriti.webp"),
      image: absoluteUrl("/logo_sanskriti.webp"),
      email: SITE.email,
      telephone: SITE.phone,
      address: {
        "@type": "PostalAddress",
        streetAddress: SITE.street,
        addressLocality: SITE.city,
        addressRegion: "Delhi",
        postalCode: SITE.postalCode,
        addressCountry: "IN",
      },
      currenciesAccepted: "INR",
      areaServed: { "@type": "Country", name: "India" },
      sameAs: [SITE.instagram],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE.name,
      url: SITE_URL,
      inLanguage: "en-IN",
      publisher: { "@id": STORE_ID },
    },
  ],
};

export const breadcrumbSchema = (items: { name: string; path: string }[]) => ({
  "@context": context,
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: item.name,
    item: absoluteUrl(item.path),
  })),
});

export function productSchema(p: CatalogProduct) {
  const images = productImages(p).map(absoluteUrl);
  const colors = [...new Set((p.colors ?? []).flatMap(colorFamilies))];
  const details = [
    ["Craft", p.craft],
    ["Occasion", p.occasion],
    ["Wedding events", p.weddingEvents?.join(", ")],
    ["Wash care", p.washCare],
    ...dimensionFields(productTypeOf(p)).map((k) => [DIMENSION_LABELS[k], p[k]] as [string, string | undefined]),
  ].filter(([, value]) => clean(value));

  return {
    "@context": context,
    "@type": "Product",
    name: clean(p.name),
    description: clean(p.description),
    url: absoluteUrl(productPath(p)),
    ...(images.length && { image: images }),
    ...(clean(p.sku) && { sku: clean(p.sku) }),
    category: [productTypeOf(p), clean(p.category)].filter(Boolean).join(" > "),
    ...(colors.length && { color: colors.join(", ") }),
    ...(details.length && {
      additionalProperty: details.map(([name, value]) => ({ "@type": "PropertyValue", name, value: clean(value) })),
    }),
    ...(Number(p.price) > 0 && { offers: {
      "@type": "Offer",
      url: absoluteUrl(productPath(p)),
      price: Number(p.price),
      priceCurrency: "INR",
      availability: `https://schema.org/${typeof p.stock === "number" && p.stock <= 0 ? "OutOfStock" : "InStock"}`,
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": STORE_ID },
    } }),
  };
}

export const productListSchema = (products: CatalogProduct[]) => ({
  "@context": context,
  "@type": "ItemList",
  numberOfItems: products.length,
  itemListElement: products.map((p, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: clean(p.name),
    url: absoluteUrl(productPath(p)),
  })),
});

export const blogSchema = (post: BlogPost) => ({
  "@context": context,
  "@type": "BlogPosting",
  headline: clean(post.title),
  ...(post.heroImage?.url && { image: post.heroImage.url }),
  datePublished: post.publishDate || post.createdAt,
  dateModified: post.updatedAt || post.createdAt,
  mainEntityOfPage: absoluteUrl(blogPath(post)),
  author: { "@id": STORE_ID },
  publisher: { "@id": STORE_ID },
});

export const faqSchema = (faqs: { question: string; answer: string }[]) => ({
  "@context": context,
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.question,
    acceptedAnswer: { "@type": "Answer", text: f.answer },
  })),
});
