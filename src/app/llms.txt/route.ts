import { blogPath, getBlogs, getProducts, productPath } from "@/lib/catalog";
import { FAQS } from "@/lib/faqs";
import { GIFTING_FAQS, giftSummary } from "@/lib/gifting";
import { productTypeOf } from "@/lib/productTags";
import { SITE, absoluteUrl, clean, excerpt } from "@/lib/site";

export const revalidate = 300;

const link = (name: string, path: string, note?: string) =>
  `- [${clean(name).replace(/[[\]]/g, "")}](${absoluteUrl(path)})${note ? `: ${note}` : ""}`;

export async function GET() {
  const [products, blogs] = await Promise.all([getProducts(), getBlogs()]);
  const types = [...new Set(products.map(productTypeOf))].sort();

  const sections = [
    `# ${SITE.name}`,
    `> ${SITE.description}`,
    [
      `- Address: ${SITE.street}, ${SITE.city} ${SITE.postalCode}, India`,
      `- Phone: ${SITE.phone}`,
      `- Email: ${SITE.email}`,
      `- Instagram: ${SITE.instagram}`,
      "- Prices are in Indian rupees (INR). Courier charges are extra.",
    ].join("\n"),
    [
      "## Saree gifting",
      "",
      giftSummary(products.filter((p) => p.isGift)),
      link("Gift sarees", "/gifting"),
      ...GIFTING_FAQS.slice(0, 2).map((f) => `- **${f.question}** ${f.answer}`),
    ].join("\n"),
    ...types.map((type) =>
      [
        `## ${type} collection`,
        "",
        ...products
          .filter((p) => productTypeOf(p) === type)
          .map((p) => {
            const stock = typeof p.stock === "number" && p.stock <= 0 ? "sold out" : "in stock";
            return link(p.name, productPath(p), `${Number(p.price) > 0 ? `₹${Number(p.price).toLocaleString("en-IN")}` : "Price on request"}${p.quoteOnly ? " (call for quote)" : ""}, ${stock}. ${excerpt(p.description, 200)}`);
          }),
      ].join("\n")
    ),
    ...(blogs.length ? [["## Journal", "", ...blogs.map((b) => link(b.title, blogPath(b), excerpt(b.excerpt || b.intro)))].join("\n")] : []),
    ["## Common questions", "", ...FAQS.map((f) => `- **${f.question}** ${f.answer}`)].join("\n"),
    [
      "## Shop information",
      "",
      link("All products", "/products"),
      link("About", "/about"),
      link("Contact", "/contact"),
      link("Shipping policy", "/shipping-policy"),
      link("Returns and refunds policy", "/refund-policy"),
    ].join("\n"),
  ];

  return new Response(`${sections.join("\n\n")}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
