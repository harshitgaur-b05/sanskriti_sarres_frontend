"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/lib/CartContext";
import { optimizeImage } from "@/lib/image";

function AccordionItem({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between py-4 text-left font-semibold text-sm text-on-surface"
      >
        {title}
        <span className="material-symbols-outlined text-on-surface-variant text-xl transition-transform duration-200"
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}>
          expand_more
        </span>
      </button>
      {open && <div className="pb-4">{children}</div>}
    </div>
  );
}

interface Product {
  _id?: string;
  id?: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  originalPrice?: number;
  stock?: number;
  image?: string;
  images?: string[];
  category: string;
  isBestSeller?: boolean;
  colors?: string[];
  similarPieces?: string[];
  sku?: string;
  occasion?: string;
  washCare?: string;
  sareeDimension?: string;
  blouseType?: string;
  blouseDimension?: string;
  craft?: string;
}

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params?.id as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const { items, addToCart, updateQty, setCartOpen } = useCart();

  useEffect(() => {
    if (!productId) return;

    fetch(`${BACKEND_URL}/api/products/${productId}?t=${Date.now()}`, { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error("Product not found");
        return res.json();
      })
      .then((data) => {
        setProduct(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Fetch product error:", err);
        setError("Saree details could not be loaded or piece is unavailable.");
        setLoading(false);
      });
  }, [productId]);

  const handleAddToCart = () => {
    if (!product) return;
    const pid = product._id || product.id || productId;
    for (let i = 0; i < quantity; i++) {
      addToCart({
        id: pid,
        name: product.name,
        price: Number(product.price),
        image: product.image,
        category: product.category,
      });
    }
    setCartOpen(true);
  };

  // Buy Now puts exactly the chosen quantity in the bag, then goes straight to payment.
  const handleBuyNow = () => {
    if (!product) return;
    const pid = product._id || product.id || productId;
    if (!items.some((item) => item.id === pid)) handleAddToCart();
    updateQty(pid, quantity);
    setCartOpen(false);
    router.push("/checkout");
  };

  if (loading) {
    return (
      <div role="status" aria-label="Loading saree" className="max-w-container-max mx-auto w-full px-margin-mobile md:px-margin-desktop py-8 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 animate-pulse">
        <div className="lg:col-span-7 aspect-[3/4] rounded-xl bg-surface-container-high" />
        <div className="lg:col-span-5 space-y-4">
          <div className="h-8 w-3/4 rounded bg-surface-container-high" />
          <div className="h-7 w-1/3 rounded bg-surface-container-high" />
          <div className="h-28 rounded bg-surface-container" />
          <div className="h-14 rounded bg-surface-container-high" />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4 py-16 text-center">
        <div className="space-y-4 max-w-md">
          <span className="material-symbols-outlined text-6xl text-on-surface-variant/30">find_in_page</span>
          <h1 className="font-headline-md text-2xl text-on-surface">Piece Unavailable</h1>
          <p className="text-xs text-on-surface-variant">{error || "The requested saree drape could not be located in our active vault."}</p>
          <Link href="/products" className="inline-block px-6 py-3 bg-primary text-on-primary text-xs uppercase tracking-widest font-label-md">
            Explore Full Saree Collection
          </Link>
        </div>
      </div>
    );
  }

  const stock = typeof product.stock === "number" ? product.stock : 10;
  const isOutOfStock = stock <= 0;
  const gallery = product.images?.length ? product.images : product.image ? [product.image] : [];
  const mainImage = gallery[Math.min(activeImage, Math.max(gallery.length - 1, 0))];

  return (
    <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop pt-8 pb-24 md:py-16">
      <div className="mb-6 flex items-center gap-2 text-xs text-on-surface-variant">
        <Link href="/" className="hover:text-primary transition-colors">Home</Link>
        <span>/</span>
        <Link href="/products" className="hover:text-primary transition-colors">Products</Link>
        <span>/</span>
        <span className="text-on-surface font-semibold truncate max-w-xs">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Product Image Stage */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-xl overflow-hidden bg-surface-container border border-outline-variant/30 shadow-lg flex items-center justify-center aspect-[3/4] max-h-[85vh] w-full">
            <img
              key={mainImage}
              fetchPriority="high"
              src={optimizeImage(mainImage || "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=1200", 1200)}
              alt={product.name}
              className="swap-in w-full h-full object-contain"
            />
          </div>
          {gallery.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {gallery.map((url, i) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  aria-label={`View photo ${i + 1}`}
                  className={`flex-shrink-0 w-16 h-20 md:w-20 md:h-24 rounded-md overflow-hidden border-2 transition-colors ${
                    i === activeImage ? "border-primary" : "border-outline-variant/30 hover:border-primary/60"
                  }`}
                >
                  <img src={optimizeImage(url, 200)} alt={`${product.name} ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
          {/* Badges below image — never overlap on mobile */}
          <div className="flex flex-wrap gap-2 pt-1">
            {product.isBestSeller && (
              <span className="bg-[#8B1A1A] text-white font-bold text-[10px] uppercase tracking-widest px-3 py-1.5">
                Archival Bestseller
              </span>
            )}
            <span className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 ${
              isOutOfStock ? "bg-on-surface text-surface" : "bg-primary text-on-primary"
            }`}>
              {isOutOfStock ? "Sold Out" : "In Stock"}
            </span>
          </div>
        </div>

        {/* Product Info & Actions */}
        <div className="lg:col-span-5 space-y-6 lg:pl-4">
          <div>
            <span className="font-caption text-xs uppercase tracking-[0.25em] text-primary block mb-2 font-semibold">
              {product.category} Handloom Edit
            </span>
            <h1 className="font-headline-lg text-2xl md:text-3xl text-on-surface leading-tight mb-3">
              {product.name}
            </h1>
            <div className="flex flex-wrap items-baseline gap-2 mb-1">
              <span className="font-headline-md text-xl md:text-2xl font-bold text-on-surface">
                ₹{Number(product.price).toLocaleString("en-IN")}
              </span>
              {(() => {
                const orig = (product as any).originalPrice && (product as any).originalPrice > product.price
                  ? (product as any).originalPrice
                  : null;
                if (!orig) return null;
                const disc = Math.round(((orig - product.price) / orig) * 100);
                return (
                  <>
                    <span className="text-sm text-gray-400 line-through">
                      ₹{Number(orig).toLocaleString("en-IN")}
                    </span>
                    <span className="text-sm font-bold text-[#8B1A1A]">{disc}% OFF</span>
                  </>
                );
              })()}
            </div>
            <p className="text-xs text-on-surface-variant">(Inclusive of all taxes){typeof product.stock === "number" && product.stock > 0 && product.stock <= 3 && (
              <> · <span className="text-rose-700 font-semibold">Only {product.stock} left</span></>
            )}</p>

            {/* Colors Display */}
            {product.colors && product.colors.length > 0 && (
              <div className="mt-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant block mb-2">Available Colors</span>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map(color => {
                    const isHex = color.startsWith("#");
                    // Minimal preset map just for the product page display
                    const presetLabels: Record<string, string> = {
                      "#9B1B30": "Ruby Red", "#5C1A1A": "Deep Maroon", "#1B3A6B": "Royal Blue", "#006B5E": "Peacock Green",
                      "#C8960C": "Gold", "#F5F0E8": "Ivory", "#C89A2A": "Mustard", "#D4687A": "Rose Pink",
                      "#6B3FA0": "Violet", "#C4562A": "Brick Orange", "#0F7E7E": "Teal", "#1A237E": "Navy",
                      "#D4C5A9": "Beige", "#1A1A1A": "Black", "#F8F8F8": "White"
                    };
                    return (
                      <div key={color} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-outline-variant bg-surface-container-low shadow-sm">
                        {isHex && (
                          <span 
                            className="w-3 h-3 rounded-full border border-outline-variant/50 flex-shrink-0 shadow-sm"
                            style={{ backgroundColor: color }}
                          />
                        )}
                        <span className="text-xs text-on-surface font-medium">
                          {isHex ? (presetLabels[color] || "Color") : color}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-outline-variant/30 py-4 space-y-2 font-body-md text-xs text-on-surface-variant leading-relaxed">
            <p>{product.description}</p>
          </div>

          {/* Quantity Selector & Add to Cart */}
          <div className="space-y-4 pt-2">
            {!isOutOfStock && (
              <div className="flex items-center gap-3">
                <span className="font-label-md text-xs uppercase tracking-wider text-on-surface">Quantity:</span>
                <div className="flex items-center border border-outline-variant rounded-md overflow-hidden bg-surface-container-low">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3 py-1.5 text-on-surface hover:bg-surface-container font-bold text-sm"
                  >
                    -
                  </button>
                  <span className="px-4 py-1.5 text-xs font-semibold text-on-surface min-w-[3rem] text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
                    className="px-3 py-1.5 text-on-surface hover:bg-surface-container font-bold text-sm"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className="flex-1 py-4 bg-primary text-on-primary font-label-md text-xs uppercase tracking-widest rounded-xs hover:bg-tertiary-container press shadow-md cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed font-bold"
              >
                {isOutOfStock ? "Out of Stock" : "Add to Shopping Bag"}
              </button>
              {!isOutOfStock && (
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="press flex-1 py-4 px-6 bg-[#8B1A1A] text-white font-label-md text-xs uppercase tracking-widest rounded-xs hover:bg-[#6B1414] shadow-md font-bold cursor-pointer"
                >
                  Buy Now
                </button>
              )}
            </div>

            <ul className="grid gap-1.5 text-xs text-on-surface-variant">
              {[
                ["verified", "Secure UPI, card & net banking payment via Razorpay"],
                ["local_shipping", "Delivered in 3–7 business days after dispatch. Courier charge is extra"],
                ["check_circle", "Replacement or refund for damaged or wrong pieces"],
              ].map(([icon, text]) => (
                <li key={icon} className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-base text-[#8B1A1A]" aria-hidden="true">{icon}</span>
                  {text}
                </li>
              ))}
            </ul>

            {/* Unstitched Disclaimer */}
            <div className="bg-surface-container border border-outline-variant/40 rounded-lg p-3 flex gap-2 items-start mt-4">
              <span className="material-symbols-outlined text-on-surface-variant text-sm">info</span>
              <p className="text-on-surface-variant text-[10px] uppercase tracking-wider">Note: Saree comes unstitched. We do not provide stitching, fall, or picot services.</p>
            </div>
          </div>

          {/* Product Specifications Table */}
          <div className="mt-8 mb-4">
            <h3 className="font-headline-md text-sm uppercase tracking-wider font-bold mb-4 text-on-surface">Product Details</h3>
            <div className="border border-outline-variant/30 rounded-lg overflow-hidden flex flex-col">
              {product.sku && (
                <div className="grid grid-cols-2 border-b border-outline-variant/30 last:border-b-0">
                  <div className="p-3 bg-surface-container-low text-xs text-on-surface-variant font-medium">SKU</div>
                  <div className="p-3 text-xs text-on-surface font-semibold">{product.sku}</div>
                </div>
              )}
              {product.category && (
                <div className="grid grid-cols-2 border-b border-outline-variant/30 last:border-b-0">
                  <div className="p-3 bg-surface-container-low text-xs text-on-surface-variant font-medium">Category</div>
                  <div className="p-3 text-xs text-on-surface font-semibold">{product.category}</div>
                </div>
              )}
              {product.occasion && (
                <div className="grid grid-cols-2 border-b border-outline-variant/30 last:border-b-0">
                  <div className="p-3 bg-surface-container-low text-xs text-on-surface-variant font-medium">Occasion</div>
                  <div className="p-3 text-xs text-on-surface font-semibold">{product.occasion}</div>
                </div>
              )}
              {product.washCare && (
                <div className="grid grid-cols-2 border-b border-outline-variant/30 last:border-b-0">
                  <div className="p-3 bg-surface-container-low text-xs text-on-surface-variant font-medium">Wash Care</div>
                  <div className="p-3 text-xs text-on-surface font-semibold">{product.washCare}</div>
                </div>
              )}
              {product.craft && (
                <div className="grid grid-cols-2 border-b border-outline-variant/30 last:border-b-0">
                  <div className="p-3 bg-surface-container-low text-xs text-on-surface-variant font-medium">Craft</div>
                  <div className="p-3 text-xs text-on-surface font-semibold">{product.craft}</div>
                </div>
              )}
              {product.sareeDimension && (
                <div className="grid grid-cols-2 border-b border-outline-variant/30 last:border-b-0">
                  <div className="p-3 bg-surface-container-low text-xs text-on-surface-variant font-medium">Saree Dimension</div>
                  <div className="p-3 text-xs text-on-surface font-semibold">{product.sareeDimension}</div>
                </div>
              )}
              {product.blouseType && (
                <div className="grid grid-cols-2 border-b border-outline-variant/30 last:border-b-0">
                  <div className="p-3 bg-surface-container-low text-xs text-on-surface-variant font-medium">Blouse Type</div>
                  <div className="p-3 text-xs text-on-surface font-semibold">{product.blouseType}</div>
                </div>
              )}
              {product.blouseDimension && (
                <div className="grid grid-cols-2 border-b border-outline-variant/30 last:border-b-0">
                  <div className="p-3 bg-surface-container-low text-xs text-on-surface-variant font-medium">Blouse Dimension</div>
                  <div className="p-3 text-xs text-on-surface font-semibold">{product.blouseDimension}</div>
                </div>
              )}
            </div>
          </div>

          {/* Accordion Sections */}
          <div className="mt-4 border-t border-outline-variant/20 divide-y divide-outline-variant/20">
            <AccordionItem title="Delivery & Returns">
              <ul className="list-disc list-inside text-xs text-on-surface-variant space-y-1.5 leading-relaxed">
                <li>Domestic delivery across India (customer pays standard shipping charges at checkout)</li>
                <li>Estimated delivery within 3–7 business days post-dispatch</li>
                <li>Damaged, defective, or incorrect products are fully covered with replacement or refund</li>
                <li>For complete details, view our <Link href="/shipping-policy" className="text-primary underline">Shipping Policy</Link> and <Link href="/refund-policy" className="text-primary underline">Returns &amp; Refunds Policy</Link></li>
              </ul>
            </AccordionItem>
            <AccordionItem title="Contact & Store Support">
              <div className="text-xs text-on-surface-variant space-y-2">
                <p>Reach out to our customer support team for inquiries:</p>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm text-primary">mail</span>
                  <a href="mailto:sanskritisareeemail@gmail.com" className="text-primary underline">
                    sanskritisareeemail@gmail.com
                  </a>
                </div>
                <div className="flex items-start gap-2 pt-1">
                  <span className="material-symbols-outlined text-sm text-on-surface-variant">store</span>
                  <span>D 663, Main 100 Feet Rd, Shahdara, Delhi, 110032, India</span>
                </div>
              </div>
            </AccordionItem>
            <AccordionItem title="Product & Seller Details">
              <div className="text-xs text-on-surface-variant space-y-1 leading-relaxed">
                <div><strong>Country of Origin:</strong> India</div>
                <div><strong>Item Type:</strong> Traditional Unstitched Saree Drape</div>
                <div><strong>Blouse Piece:</strong> Included (Unstitched)</div>
                <div className="pt-1">
                  <strong>Sold &amp; Marketed By:</strong><br />
                  Sanskriti Sarees Mill<br />
                  D 663, Main 100 Feet Rd, Chanderlok Colony, Shahdara, Delhi – 110093, India
                </div>
              </div>
            </AccordionItem>
          </div>

        </div>
      </div>

      {/* Sticky Bottom Add to Cart (Mobile Only) */}
      {!isOutOfStock && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-surface border-t border-outline-variant/30 p-3 shadow-[0_-4px_10px_rgba(0,0,0,0.05)] z-40 flex items-center justify-between gap-4 pb-safe">
          <div className="flex flex-col">
            <span className="text-[9px] uppercase text-on-surface-variant tracking-wider font-semibold">Price</span>
            <span className="text-sm font-bold text-on-surface">₹{Number(product.price).toLocaleString("en-IN")}</span>
          </div>
          <button
            onClick={handleAddToCart}
            className="press flex-1 py-3 border border-on-surface text-on-surface font-label-md text-[11px] uppercase tracking-widest rounded-sm font-bold"
          >
            Add to Bag
          </button>
          <button
            onClick={handleBuyNow}
            className="press flex-1 py-3 bg-[#8B1A1A] text-white font-label-md text-[11px] uppercase tracking-widest rounded-sm font-bold"
          >
            Buy Now
          </button>
        </div>
      )}
    </div>
  );
}
