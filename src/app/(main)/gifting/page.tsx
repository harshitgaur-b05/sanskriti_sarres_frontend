import type { Metadata } from "next";
import Chaukhat from "@/components/Chaukhat";
import GiftingShop from "@/components/GiftingShop";
import { getProducts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Saree Gifting | Gifts under ₹500, ₹800 and ₹1,000",
  description: "Sarees for weddings, festivals and family gifting from Sanskriti Sarees Mill, Shahdara, Delhi. Shop by price and fabric, with bulk enquiry on WhatsApp.",
  alternates: { canonical: "/gifting" },
};

export default async function GiftingPage() {
  const gifts = (await getProducts()).filter((p) => p.isGift);
  return (
    <>
      <header className="mb-6">
        <Chaukhat />
      </header>
      <GiftingShop products={gifts} />
    </>
  );
}
