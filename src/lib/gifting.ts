import type { CatalogProduct } from "./catalog";
import { FAQS } from "./faqs";
import { SITE } from "./site";

export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** Numbers quoted on the gifting page, taken from the live catalogue so they stay true. */
export function giftFacts(gifts: CatalogProduct[]) {
  const prices = gifts.map((p) => Number(p.price)).filter((n) => n > 0);
  return { count: gifts.length, min: prices.length ? Math.min(...prices) : 0, max: prices.length ? Math.max(...prices) : 0 };
}

export function giftSummary(gifts: CatalogProduct[]) {
  const { count, min } = giftFacts(gifts);
  const range = min ? `, starting from ${rupees(min)}` : "";
  const stock = count ? ` There ${count === 1 ? "is 1 gift saree" : `are ${count} gift sarees`} online now${range}.` : "";
  return `${SITE.name} is a saree shop in Shahdara, Delhi, selling sarees for gifting at weddings, festivals and family functions.${stock} Courier charges are extra, and we deliver only within India.`;
}

const shared = (question: string) => FAQS.filter((f) => f.question === question);

export const GIFTING_FAQS = [
  {
    question: "Can I order gift sarees in bulk?",
    answer: "Yes. Open any gift saree, choose Enquire on WhatsApp, enter how many pieces you need and by when, and send us the message. We reply with availability and price.",
  },
  {
    question: "Can I see the gift sarees before buying?",
    answer: `Yes. Visit the shop at ${SITE.street}, ${SITE.city} ${SITE.postalCode}, or call ${SITE.phone}.`,
  },
  ...shared("Do you deliver across India?"),
  ...shared("Is delivery free?"),
  ...shared("Is Cash on Delivery available?"),
  ...shared("Are the sarees stitched, and is a blouse piece included?"),
];
