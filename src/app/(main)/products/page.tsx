import type { Metadata } from "next";
import { connection } from "next/server";
import JsonLd from "@/components/JsonLd";
import ProductsPage from "@/components/ProductListing";
import { getProducts } from "@/lib/catalog";
import { breadcrumbSchema, productListSchema } from "@/lib/structuredData";

export const metadata: Metadata = {
  title: "Shop Sarees & Lehengas Online",
  description:
    "Browse sarees and lehengas from Sanskriti Sarees Mill, Shahdara, Delhi. Filter by category, wedding event, price and colour. Delivery across India.",
  // Filtered views (?category=...) are versions of this page, not separate ones.
  alternates: { canonical: "/products" },
};

export default async function Page() {
  // Filters live in the URL, so render per request; otherwise the HTML would only contain a loading skeleton.
  await connection();
  // If the backend is slow, the page still opens and the browser loads the products itself.
  const products = await getProducts().catch(() => []);
  return (
    <>
      <ProductsPage initialProducts={products} />
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Products", path: "/products" }])} />
      {products.length > 0 && <JsonLd data={productListSchema(products)} />}
    </>
  );
}
