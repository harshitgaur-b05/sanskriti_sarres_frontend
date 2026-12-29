/** Business facts used by metadata, structured data, the sitemap and llms.txt. Change them here only. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.sanskritisareesmills.com").replace(/\/+$/, "");

export const SITE = {
  name: "Sanskriti Sarees Mill",
  description:
    "Sanskriti Sarees Mill is a saree and lehenga shop in Shahdara, Delhi. It sells traditional, bridal and festive wear in store and online, with delivery across India.",
  email: "sanskritisareeemail@gmail.com",
  phone: "+91 80101 52125",
  instagram: "https://www.instagram.com/sanskriti.sareemill/",
  street: "D 663, Main 100 Feet Rd, Chanderlok Colony, Durgapuri Extension, Shahdara",
  city: "Delhi",
  postalCode: "110093",
};

export const PHONE_HREF = `tel:${SITE.phone.replace(/\s/g, "")}`;

/** A chat with the shop, with the first message filled in. wa.me wants the number as digits only. */
export const whatsappHref = (text: string) => `https://wa.me/${SITE.phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;

export const absoluteUrl = (path: string) => new URL(path, SITE_URL).toString();

export const clean = (text?: string) => (text ?? "").replace(/\s+/g, " ").trim();

/** Shortens text at a word boundary, for meta descriptions. */
export function excerpt(text: string | undefined, max = 155): string {
  const value = clean(text);
  if (value.length <= max) return value;
  return `${value.slice(0, max - 1).replace(/\s+\S*$/, "").replace(/[\s,;:.–—-]+$/, "")}…`;
}
