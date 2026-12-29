"use client";

import { adminFetch } from "@/lib/adminApi";
import React, { useState } from "react";
import ProductImagesField, { MIN_PRODUCT_IMAGES } from "../ProductImagesField";
import ProductTagsFields from "../ProductTagsFields";
import {
  categoryOptions,
  DEFAULT_SAREE_DIMENSION,
  DIMENSION_KEYS,
  DIMENSION_LABELS,
  dimensionFields,
  PRESET_COLORS,
  type DimensionKey,
} from "@/lib/productTags";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

interface Props {
  /** Existing products, so categories used before are offered again. */
  products: { category: string }[];
  onSuccess: () => void;
  showToast: (msg: string, type?: "success" | "error") => void;
}

// Spec fields that are usually the same across a category. We remember the
// last values used per category and pre-fill them next time.
const SPEC_KEYS = ["occasion", "washCare", "craft", ...DIMENSION_KEYS] as const;
type SpecKey = (typeof SPEC_KEYS)[number];
const DEFAULTS_STORAGE_KEY = "sanskriti_category_defaults_v1";

function loadDefaults(): Record<string, Partial<Record<SpecKey, string>>> {
  try {
    return JSON.parse(localStorage.getItem(DEFAULTS_STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

const emptyForm = {
  name: "",
  slug: "",
  description: "",
  price: "",
  originalPrice: "",
  quoteOnly: false,
  stock: "1",
  images: [] as string[],
  category: "Kanjivaram Silk",
  customCategory: "",
  isBestSeller: false,
  colors: [] as string[],
  customColorText: "",
  sku: "",
  occasion: "",
  productType: "Saree",
  weddingEvents: [] as string[],
  isGift: false,
  washCare: "",
  sareeDimension: DEFAULT_SAREE_DIMENSION,
  blouseType: "",
  blouseDimension: "",
  kurtaDimension: "",
  salwarDimension: "",
  dupattaDimension: "",
  craft: "",
};

const inputCls =
  "w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-neutral-100 focus:outline-none focus:border-amber-500";
const labelCls = "block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-2";

export default function AddProductTab({ products, onSuccess, showToast }: Props) {
  const [form, setForm] = useState(emptyForm);
  const [showMore, setShowMore] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [autoFilled, setAutoFilled] = useState(false);

  const set = (key: string, value: string | boolean | string[]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  // Pre-fill empty spec fields from the last product saved in this category.
  const applyCategoryDefaults = (category: string, base = form) => {
    const saved = loadDefaults()[category];
    if (!saved) return base;
    const next = { ...base };
    let filled = false;
    for (const k of SPEC_KEYS) {
      if (!next[k] && saved[k]) {
        next[k] = saved[k] as string;
        filled = true;
      }
    }
    setAutoFilled(filled);
    return next;
  };

  const onCategoryChange = (category: string) => {
    setAutoFilled(false);
    setForm((prev) => applyCategoryDefaults(category, { ...prev, category }));
  };

  const toggleColor = (hex: string) =>
    set("colors", form.colors.includes(hex) ? form.colors.filter((c) => c !== hex) : [...form.colors, hex]);

  const finalCategory =
    form.category === "Other (custom)"
      ? form.customCategory.trim() || "Uncategorised"
      : form.category;

  // Include the selected one so it stays listed while the catalogue reloads.
  const categories = categoryOptions([...products.map((p) => p.category), form.category === "Other (custom)" ? "" : form.category]);
  const dimensions = dimensionFields(form.productType);
  // Fields that don't apply to this product type are saved empty.
  const dimensionValue = (key: DimensionKey) => (dimensions.includes(key) ? form[key].trim() : "");

  const submit = async (status: "active" | "draft") => {
    if (!form.name.trim() || (!form.price && !form.quoteOnly)) {
      showToast("Product name and price are required.", "error");
      return;
    }
    // Drafts need photos too: the server enforces the minimum on every product.
    if (form.images.length < MIN_PRODUCT_IMAGES) {
      showToast(`Please add at least ${MIN_PRODUCT_IMAGES} product photos (you have ${form.images.length}).`, "error");
      return;
    }

    setSubmitting(true);
    try {
      const res = await adminFetch(`${BACKEND_URL}/api/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          slug: form.slug || undefined,
          description: form.description,
          price: form.price,
          originalPrice: form.originalPrice || undefined,
          quoteOnly: form.quoteOnly,
          stock: form.stock,
          image: form.images[0],
          images: form.images,
          category: finalCategory,
          isBestSeller: form.isBestSeller,
          status,
          colors: form.colors,
          similarPieces: [],
          sku: form.sku,
          occasion: form.occasion,
          productType: form.productType,
          weddingEvents: form.weddingEvents,
          isGift: form.isGift,
          washCare: form.washCare,
          ...Object.fromEntries(DIMENSION_KEYS.map((k) => [k, dimensionValue(k)])),
          craft: form.craft,
        }),
      });

      if (res.ok) {
        // Remember specs for this category so the next product is pre-filled
        try {
          const all = loadDefaults();
          const specs: Partial<Record<SpecKey, string>> = { ...(all[finalCategory] || {}) };
          for (const k of SPEC_KEYS) if (form[k].trim()) specs[k] = form[k].trim();
          all[finalCategory] = specs;
          localStorage.setItem(DEFAULTS_STORAGE_KEY, JSON.stringify(all));
        } catch {
          /* storage unavailable — defaults are a convenience only */
        }

        showToast(status === "draft" ? "Saved as draft — publish it from the catalog." : "Product published!");
        // Keep category + specs for fast repeat entry; clear the per-piece fields.
        setForm(
          applyCategoryDefaults(finalCategory, {
            ...emptyForm,
            category: finalCategory,
            productType: form.productType,
            price: form.price,
            originalPrice: form.originalPrice,
            quoteOnly: form.quoteOnly,
          })
        );
        onSuccess();
      } else {
        const err = await res.json().catch(() => ({}));
        showToast(err.message || "Failed to create product", "error");
      }
    } catch {
      showToast("Server error occurred", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const discount =
    form.price && form.originalPrice && Number(form.originalPrice) > Number(form.price)
      ? Math.round(((Number(form.originalPrice) - Number(form.price)) / Number(form.originalPrice)) * 100)
      : 0;

  const specField = (label: string, key: SpecKey | "sku", placeholder: string) => (
    <div>
      <label className={labelCls}>{label}</label>
      <input
        type="text"
        placeholder={placeholder}
        value={form[key]}
        onChange={(e) => set(key, e.target.value)}
        className={inputCls}
      />
    </div>
  );

  const photosOk = form.images.length >= MIN_PRODUCT_IMAGES;

  return (
    <div className="max-w-6xl">
      <div className="mb-6">
        <h2 className="text-2xl font-serif font-bold text-amber-100">Add New Product</h2>
        <p className="text-sm text-neutral-400">Photos, name, price, stock — that&apos;s all you need. Everything else is optional.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-6 items-start">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit("active");
          }}
          className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 md:p-8 space-y-6"
        >
          {/* 1. Photos */}
          <ProductImagesField images={form.images} onChange={(imgs) => set("images", imgs)} showToast={showToast} />

          {/* 2. Name + category */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className={labelCls}>Product Name *</label>
              <input
                type="text"
                placeholder="e.g. Kanjivaram Brocade Silk Saree"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Category *</label>
              <select value={form.category} onChange={(e) => onCategoryChange(e.target.value)} className={inputCls}>
                {[...categories, "Other (custom)"].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              {form.category === "Other (custom)" && (
                <input
                  type="text"
                  placeholder="e.g. Ikkat, Jamdani, Sambalpuri…"
                  value={form.customCategory}
                  onChange={(e) => set("customCategory", e.target.value)}
                  className={`${inputCls} mt-2 border-amber-700/60`}
                />
              )}
            </div>
          </div>

          <ProductTagsFields
            productType={form.productType}
            weddingEvents={form.weddingEvents}
            isGift={form.isGift}
            onGiftChange={(v) => set("isGift", v)}
            onTypeChange={(v) => set("productType", v)}
            onEventsChange={(v) => set("weddingEvents", v)}
          />

          {/* 3. Price + stock */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className={labelCls}>Selling Price (₹) {form.quoteOnly ? "(optional)" : "*"}</label>
              <input type="number" min={0} placeholder="9999" value={form.price} onChange={(e) => set("price", e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>MRP (₹) <span className="text-neutral-500 normal-case text-[10px]">optional</span></label>
              <input type="number" min={0} placeholder="12999" value={form.originalPrice} onChange={(e) => set("originalPrice", e.target.value)} className={inputCls} />
              {discount > 0 && <p className="text-[10px] text-amber-500 mt-1">{discount}% off will be shown</p>}
            </div>
            <div>
              <label className={labelCls}>Stock</label>
              <input type="number" min={0} placeholder="1" value={form.stock} onChange={(e) => set("stock", e.target.value)} className={inputCls} />
            </div>
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" checked={form.quoteOnly} onChange={(e) => set("quoteOnly", e.target.checked)} className="w-4 h-4 accent-amber-500" />
            <span className="text-sm text-amber-200">Call for quote, no online payment <span className="text-neutral-500">(leave price empty to show &ldquo;Price on request&rdquo;)</span></span>
          </label>

          {/* 4. Description */}
          <div>
            <label className={labelCls}>Description</label>
            <textarea
              rows={3}
              placeholder="Fabric quality, zari work, occasion suitability…"
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              className={inputCls}
            />
          </div>

          {/* 5. More details (collapsed) */}
          <div className="border border-neutral-800 rounded-xl">
            <button
              type="button"
              onClick={() => {
                if (!showMore) setForm((f) => applyCategoryDefaults(f.category, f));
                setShowMore((v) => !v);
              }}
              className="w-full flex items-center justify-between px-4 py-3 text-left"
            >
              <span className="text-sm font-semibold text-amber-100">
                More details <span className="text-neutral-500 font-normal">— colours, specifications, SKU, URL</span>
              </span>
              <span className="material-symbols-outlined text-neutral-400 transition-transform" style={{ transform: showMore ? "rotate(180deg)" : "none" }}>
                expand_more
              </span>
            </button>

            {showMore && (
              <div className="px-4 pb-5 space-y-6 border-t border-neutral-800 pt-5">
                {autoFilled && (
                  <p className="text-[11px] text-emerald-400">
                    Specifications were pre-filled from your last &ldquo;{finalCategory}&rdquo; product. Edit anything that&apos;s different.
                  </p>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {specField("SKU", "sku", "e.g. SAPP01AC3588")}
                  {specField("Occasion", "occasion", "e.g. Festive Wear")}
                  {specField("Craft", "craft", "e.g. Woven")}
                  {specField("Wash Care", "washCare", "e.g. Dry Clean")}
                  {dimensions.map((k) => (
                    <React.Fragment key={k}>
                      {specField(DIMENSION_LABELS[k], k, k === "blouseType" ? "e.g. Unstitched Blouse Piece" : "e.g. 2.50 m")}
                    </React.Fragment>
                  ))}
                  <div>
                    <label className={labelCls}>Custom URL slug</label>
                    <input
                      type="text"
                      placeholder="auto-generated from name"
                      value={form.slug}
                      onChange={(e) => set("slug", e.target.value)}
                      className={inputCls}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelCls}>Colours</label>
                  <div className="flex flex-wrap gap-2">
                    {PRESET_COLORS.map((color) => {
                      const active = form.colors.includes(color.hex);
                      return (
                        <button
                          key={color.hex}
                          type="button"
                          onClick={() => toggleColor(color.hex)}
                          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border transition-all ${
                            active ? "border-amber-500 text-amber-200 bg-amber-950/40" : "border-neutral-700 text-neutral-400 hover:border-neutral-500"
                          }`}
                        >
                          <span className="w-3 h-3 rounded-full border border-white/20 flex-shrink-0" style={{ backgroundColor: color.hex }} />
                          {color.label}
                        </button>
                      );
                    })}
                    {form.colors
                      .filter((c) => !c.startsWith("#"))
                      .map((custom) => (
                        <button
                          key={custom}
                          type="button"
                          onClick={() => set("colors", form.colors.filter((c) => c !== custom))}
                          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border border-amber-500 text-amber-200 bg-amber-950/40"
                        >
                          <span className="material-symbols-outlined text-[12px]">close</span>
                          {custom}
                        </button>
                      ))}
                  </div>
                  <div className="flex items-center gap-2 mt-3">
                    <input
                      type="text"
                      placeholder="Add custom colour name…"
                      value={form.customColorText}
                      onChange={(e) => set("customColorText", e.target.value)}
                      className="bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-1.5 text-xs text-neutral-100 focus:outline-none focus:border-amber-500"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const t = form.customColorText.trim();
                        if (t && !form.colors.includes(t)) {
                          set("colors", [...form.colors, t]);
                          set("customColorText", "");
                        }
                      }}
                      className="px-3 py-1.5 bg-neutral-800 text-amber-400 text-xs rounded-lg hover:bg-neutral-700"
                    >
                      Add
                    </button>
                  </div>
                </div>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isBestSeller}
                    onChange={(e) => set("isBestSeller", e.target.checked)}
                    className="w-4 h-4 accent-amber-500"
                  />
                  <span className="text-sm font-medium text-amber-200">Mark as Best Seller</span>
                </label>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              disabled={submitting}
              onClick={() => submit("draft")}
              className="sm:w-48 py-3.5 bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-neutral-100 rounded-xl font-semibold text-sm transition-colors disabled:opacity-50"
            >
              Save as draft
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-3.5 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white rounded-xl font-semibold text-sm shadow-lg shadow-amber-950/50 transition-all disabled:opacity-50"
            >
              {submitting ? "Saving…" : "Publish product"}
            </button>
          </div>
          {!photosOk && (
            <p className="text-[11px] text-neutral-500 -mt-3">
              {MIN_PRODUCT_IMAGES - form.images.length} more photo{MIN_PRODUCT_IMAGES - form.images.length === 1 ? "" : "s"} needed before you can save.
            </p>
          )}
        </form>

        {/* Live preview */}
        <aside className="lg:sticky lg:top-6">
          <p className="text-[11px] uppercase tracking-wider text-neutral-500 mb-2">Live preview</p>
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden">
            <div className="aspect-[3/4] bg-neutral-950 relative">
              {form.images[0] ? (
                <img src={form.images[0]} alt="Preview" className="w-full h-full object-contain" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-neutral-600 text-xs">Cover photo appears here</div>
              )}
              {form.isBestSeller && (
                <span className="absolute top-3 right-3 bg-gradient-to-r from-amber-500 to-rose-600 text-white px-3 py-1 rounded-full text-xs font-bold">★ Best Seller</span>
              )}
              {Number(form.stock) <= 0 && (
                <span className="absolute top-3 left-3 bg-rose-700 text-white px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase">Sold out</span>
              )}
            </div>
            <div className="p-4">
              <p className="text-[10px] uppercase tracking-wider text-amber-400/80">{finalCategory}</p>
              <h3 className="text-base font-serif font-bold text-neutral-100 mt-0.5 line-clamp-2">
                {form.name || "Product name"}
              </h3>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-lg font-bold text-amber-400">
                  {Number(form.price) > 0 ? `₹${Number(form.price).toLocaleString("en-IN")}` : form.quoteOnly ? "Price on request" : "₹—"}
                </span>
                {discount > 0 && (
                  <>
                    <span className="text-xs text-neutral-500 line-through">₹{Number(form.originalPrice).toLocaleString("en-IN")}</span>
                    <span className="text-[10px] text-emerald-400 font-semibold">{discount}% off</span>
                  </>
                )}
              </div>
              {form.colors.length > 0 && (
                <div className="flex gap-1 mt-3">
                  {form.colors.filter((c) => c.startsWith("#")).map((hex) => (
                    <span key={hex} className="w-4 h-4 rounded-full border border-white/20" style={{ backgroundColor: hex }} />
                  ))}
                </div>
              )}
              {form.images.length > 1 && (
                <p className="text-[10px] text-neutral-500 mt-3">{form.images.length} photos in gallery</p>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
