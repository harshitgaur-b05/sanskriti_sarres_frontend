import type { Metadata } from "next";
import HomePage from "@/components/HomePage";
import { getProducts } from "@/lib/catalog";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Page() {
  return <HomePage initialProducts={await getProducts()} />;
}
