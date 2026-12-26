import type { Metadata } from "next";
import HomePage from "@/components/HomePage";
import { getHomeSections, getProducts } from "@/lib/catalog";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Page() {
  const [products, home] = await Promise.all([getProducts(), getHomeSections()]);
  return <HomePage initialProducts={products} initialHome={home} />;
}
