import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import ProductDetail from "@/components/ProductDetail";
import { decodeParam, getProduct, getProducts, productPath } from "@/lib/catalog";
import { productImages } from "@/lib/productImages";
import { clean, excerpt } from "@/lib/site";
import { breadcrumbSchema, productSchema } from "@/lib/structuredData";

type Props = { params: Promise<{ id: string }> };

// Known products are built ahead; new ones are created on their first visit.
export async function generateStaticParams() {
  return (await getProducts()).filter((p) => p.slug).map((p) => ({ id: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct(decodeParam((await params).id));
  if (!product) notFound();
  const title = clean(product.name);
  const description = excerpt(product.description);
  const url = productPath(product);
  const images = productImages(product).slice(0, 1).map((image) => ({ url: image, alt: title }));
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, images, type: "website", locale: "en_IN", siteName: "Sanskriti Sarees Mill" },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function Page({ params }: Props) {
  const product = await getProduct(decodeParam((await params).id));
  if (!product) notFound();
  return (
    <>
      <ProductDetail key={product._id || product.id} productId={product._id || product.id} initialProduct={product} />
      <JsonLd data={productSchema(product)} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Products", path: "/products" },
          { name: clean(product.name), path: productPath(product) },
        ])}
      />
    </>
  );
}
