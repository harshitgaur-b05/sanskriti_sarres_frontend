import type { Metadata } from "next";
import Chaukhat from "@/components/Chaukhat";
import GiftingGuide from "@/components/GiftingGuide";
import GiftingShop from "@/components/GiftingShop";
import JsonLd from "@/components/JsonLd";
import { getProducts } from "@/lib/catalog";
import { GIFTING_FAQS, giftFacts, giftSummary, rupees } from "@/lib/gifting";
import { productImages } from "@/lib/productImages";
import { breadcrumbSchema, faqSchema, productListSchema } from "@/lib/structuredData";
import { SITE, absoluteUrl } from "@/lib/site";

const getGifts = async () => (await getProducts()).filter((p) => p.isGift);

export async function generateMetadata(): Promise<Metadata> {
  const gifts = await getGifts();
  const { min } = giftFacts(gifts);
  const title = `Gift Sarees in Delhi${min ? ` from ${rupees(min)}` : ""} | Saree Gifting`;
  const description = `Best price in India on gift sarees for weddings, festivals and family functions from our Shahdara, Delhi shop${min ? `, from ${rupees(min)}` : ""}. Bulk enquiry on WhatsApp. Delivery across India.`;
  const image = gifts.flatMap(productImages)[0];
  const images = image ? [absoluteUrl(image)] : undefined;
  return {
    title,
    description,
    alternates: { canonical: "/gifting" },
    openGraph: { type: "website", url: "/gifting", siteName: SITE.name, locale: "en_IN", title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function GiftingPage() {
  const gifts = await getGifts();
  const { min } = giftFacts(gifts);
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Gifting", path: "/gifting" }])} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Gift sarees",
          url: absoluteUrl("/gifting"),
          description: giftSummary(gifts),
          inLanguage: "en-IN",
          about: { "@id": absoluteUrl("/#store") },
          mainEntity: productListSchema(gifts),
        }}
      />
      <JsonLd data={faqSchema(GIFTING_FAQS)} />
      <header className="mb-6">
        <Chaukhat from={min ? rupees(min) : undefined} />
      </header>
      <GiftingShop products={gifts} />
      <GiftingGuide gifts={gifts} />
    </>
  );
}
