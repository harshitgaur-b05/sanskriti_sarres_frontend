import { getProducts } from "@/lib/catalog";
import { isCloudinary, slugify, storedImages } from "@/lib/productImages";

const notFound = () => new Response("Image not found", { status: 404 });

/** Serves a product's Cloudinary photo under a readable address. See lib/productImages.ts. */
export async function GET(_req: Request, { params }: { params: Promise<{ product: string; file: string }> }) {
  const { product: folder, file } = await params;
  // Only the number picks the photo, so old addresses keep working after a product is renamed.
  const number = Number(/-(\d{1,3})\.webp$/.exec(file)?.[1]);
  if (!number) return notFound();

  const product = (await getProducts()).find((p) => slugify(p.slug) === folder);
  const stored = product && storedImages(product)[number - 1];
  if (!stored || !isCloudinary(stored)) return notFound();

  const source = stored.replace(/\/upload\/(f_auto,q_auto\/)?/, "/upload/f_webp,q_auto,w_1200,c_limit/");
  const image = await fetch(source, { cache: "no-store", signal: AbortSignal.timeout(15000) });
  if (!image.ok) return new Response("Image unavailable", { status: 502 });

  return new Response(image.body, {
    headers: {
      "Content-Type": image.headers.get("content-type") || "image/webp",
      // Kept short because the same address can show a new photo after an admin edit.
      "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
