"use client";

import Link from "next/link";
import { useCart } from "@/lib/CartContext";
import { toItem, track } from "@/lib/analytics";
import Price from "@/components/Price";
import QuoteButton from "@/components/QuoteButton";
import { optimizeImage } from "@/lib/image";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800";

export interface CardProduct {
  id?: string;
  _id?: string;
  name: string;
  slug?: string;
  price: number;
  originalPrice?: number;
  quoteOnly?: boolean;
  stock?: number;
  image?: string;
  category: string;
  isBestSeller?: boolean;
  tags?: string[];
}

export default function ProductCard({ product }: { product: CardProduct }) {
  const { addToCart } = useCart();
  const id = (product._id || product.id) as string;
  const href = `/products/${product.slug || id}`;
  const price = Number(product.price);
  const soldOut = typeof product.stock === "number" && product.stock <= 0;
  const select = () => track("select_item", { item_list_name: "Product cards", items: [toItem(product)] });
  const badge = product.isBestSeller ? "Best Seller" : product.tags?.includes("New Arrival") ? "New" : null;

  return (
    <article className="group flex flex-col h-full bg-surface-container-lowest rounded-lg overflow-hidden border border-outline-variant/30 shadow-sm transition-shadow duration-200 hover:shadow-lg">
      <Link href={href} onClick={select} className="relative block aspect-[3/4] overflow-hidden bg-surface-container">
        <img
          src={optimizeImage(product.image || FALLBACK_IMAGE, 600)}
          alt={product.name}
          width={600}
          height={800}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-contain transition-transform duration-300 ease-out group-hover:scale-[1.04]"
        />
        {badge && (
          <span className="absolute top-2 left-2 bg-[#8B1A1A] text-white px-2 py-0.5 text-[9px] font-label-md uppercase tracking-wider">
            {badge}
          </span>
        )}
      </Link>

      <div className="flex flex-col flex-1 p-2.5 md:p-3">
        <Link href={href} onClick={select} className="text-xs md:text-sm font-semibold text-on-surface line-clamp-2 leading-snug hover:text-[#8B1A1A] transition-colors">
          {product.name}
        </Link>
        <div className="mt-auto pt-1.5">
          <Price price={price} mrp={product.originalPrice} />
        </div>
        {product.quoteOnly && !soldOut ? (
          <div className="flex mt-2.5">
            <QuoteButton productId={id} productName={product.name} className="min-h-11 rounded-sm text-[10px] tracking-wider" />
          </div>
        ) : (
          <button
            type="button"
            disabled={soldOut}
            onClick={() => addToCart({ id, name: product.name, price, image: product.image, category: product.category })}
            className="press mt-2.5 w-full min-h-11 flex items-center justify-center gap-1.5 rounded-sm bg-[#8B1A1A] text-white text-[10px] font-label-md uppercase tracking-[0.18em] hover:bg-[#6B1414] disabled:bg-outline-variant disabled:cursor-not-allowed cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm" aria-hidden="true">shopping_bag</span>
            {soldOut ? "Sold Out" : "Add to Bag"}
          </button>
        )}
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="animate-pulse rounded-lg overflow-hidden border border-outline-variant/30">
      <div className="aspect-[3/4] bg-surface-container-high" />
      <div className="p-3 space-y-2">
        <div className="h-4 w-3/4 rounded bg-surface-container-high" />
        <div className="h-4 w-1/2 rounded bg-surface-container" />
        <div className="h-11 rounded-sm bg-surface-container" />
      </div>
    </div>
  );
}
