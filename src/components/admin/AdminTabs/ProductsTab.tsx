"use client";

import React, { useMemo, useRef, useState } from "react";
import ProductImagesField, { MIN_PRODUCT_IMAGES } from "../ProductImagesField";
import ProductTagsFields from "../ProductTagsFields";
import { productTypeOf } from "@/lib/productTags";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

export interface Product {
  id: string;
  _id?: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  originalPrice?: number;
  stock: number;
  image?: string;
  images?: string[];
  status?: "active" | "draft";
  category: string;
  isBestSeller?: boolean;
  colors?: string[];
  similarPieces?: string[];
  sku?: string;
  occasion?: string;
  productType?: string;
  weddingEvents?: string[];
  washCare?: string;
  sareeDimension?: string;
  blouseType?: string;
  blouseDimension?: string;
  craft?: string;
}

interface Props {
  products: Product[];
  loading: boolean;
  onRefresh: () => void;
  onAddProduct: () => void;
  onSeedProducts: () => void;
  showToast: (msg: string, type?: "success" | "error") => void;
}

// ── Edit Modal ────────────────────────────────────────────────────────────────
interface EditModalProps {
  product: Product;
  allProducts: Product[];
  onClose: () => void;
  onSaved: () => void;
  showToast: (msg: string, type?: "success" | "error") => void;
}

const PRESET_CATEGORIES = [
  "Kanjivaram Silk",
  "Banarasi Brocade",
  "Chanderi Cotton",
  "Organza Sheer",
  "Tussar Silk",
  "Bridal Collection",
  "Bandhani Tie & Dye",
  "Patan Patola",
  "Linen Wear",
  "Paithani",
  "Other",
];

const SAREE_COLORS = [
  { label: "Ruby Red", hex: "#9B1B30" },
  { label: "Deep Maroon", hex: "#5C1A1A" },
  { label: "Royal Blue", hex: "#1B3A6B" },
  { label: "Peacock Green", hex: "#006B5E" },
  { label: "Gold", hex: "#C8960C" },
  { label: "Ivory", hex: "#F5F0E8" },
  { label: "Mustard", hex: "#C89A2A" },
  { label: "Rose Pink", hex: "#D4687A" },
  { label: "Violet", hex: "#6B3FA0" },
  { label: "Brick Orange", hex: "#C4562A" },
  { label: "Teal", hex: "#0F7E7E" },
  { label: "Navy", hex: "#1A237E" },
  { label: "Beige", hex: "#D4C5A9" },
  { label: "Black", hex: "#1A1A1A" },
  { label: "White", hex: "#F8F8F8" },
];

function EditModal({ product, allProducts, onClose, onSaved, showToast }: EditModalProps) {
  const getId = (p: Product) => p._id || p.id;
  const [form, setForm] = useState({
    name: product.name,
    description: product.description,
    price: String(product.price),
    originalPrice: product.originalPrice ? String(product.originalPrice) : "",
    stock: String(product.stock),
    images: product.images?.length ? product.images : product.image ? [product.image] : [],
    category: PRESET_CATEGORIES.includes(product.category) ? product.category : "Other",
    customCategory: PRESET_CATEGORIES.includes(product.category) ? "" : product.category,
    isBestSeller: product.isBestSeller || false,
    status: (product.status || "active") as string,
    colors: product.colors || [],
    similarPieces: product.similarPieces || [],
    sku: product.sku || "",
    occasion: product.occasion || "",
    productType: productTypeOf(product),
    weddingEvents: product.weddingEvents || [],
    washCare: product.washCare || "",
    sareeDimension: product.sareeDimension || "",
    blouseType: product.blouseType || "",
    blouseDimension: product.blouseDimension || "",
    craft: product.craft || "",
  });

  const set = (key: string, val: string | boolean | string[]) =>
    setForm((prev) => ({ ...prev, [key]: val }));

  const toggleColor = (hex: string) => {
    set(
      "colors",
      form.colors.includes(hex)
        ? form.colors.filter((c) => c !== hex)
        : [...form.colors, hex]
    );
  };

  const toggleSimilar = (id: string) => {
    set(
      "similarPieces",
      form.similarPieces.includes(id)
        ? form.similarPieces.filter((s) => s !== id)
        : [...form.similarPieces, id]
    );
  };

  const handleSave = async () => {
    if (form.images.length < MIN_PRODUCT_IMAGES) {
      showToast(`Please add at least ${MIN_PRODUCT_IMAGES} product photos (you have ${form.images.length}).`, "error");
      return;
    }
    const finalCategory =
      form.category === "Other" && form.customCategory.trim()
        ? form.customCategory.trim()
        : form.category;

    try {
      const res = await fetch(`${BACKEND_URL}/api/products/${getId(product)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          description: form.description,
          price: Number(form.price),
          originalPrice: form.originalPrice ? Number(form.originalPrice) : undefined,
          stock: Number(form.stock),
          image: form.images[0],
          images: form.images,
          category: finalCategory,
          isBestSeller: form.isBestSeller,
          status: form.status,
          colors: form.colors,
          similarPieces: form.similarPieces,
          sku: form.sku,
          occasion: form.occasion,
          productType: form.productType,
          weddingEvents: form.weddingEvents,
          washCare: form.washCare,
          sareeDimension: form.sareeDimension,
          blouseType: form.blouseType,
          blouseDimension: form.blouseDimension,
          craft: form.craft,
        }),
      });
      if (res.ok) {
        showToast("Product updated!");
        onSaved();
        onClose();
      } else {
        const err = await res.json();
        showToast(err.message || "Failed to update", "error");
      }
    } catch {
      showToast("Server error", "error");
    }
  };

  const otherProducts = allProducts.filter((p) => getId(p) !== getId(product));

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-neutral-800">
          <h2 className="text-lg font-serif font-bold text-amber-100">Edit Product</h2>
          <button onClick={onClose} className="text-neutral-400 hover:text-neutral-200">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Name */}
          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">Name</label>
            <input
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-sm text-neutral-100 focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Category */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">Category</label>
              <select
                value={form.category}
                onChange={(e) => set("category", e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-sm text-neutral-100 focus:outline-none focus:border-amber-500"
              >
                {PRESET_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            {form.category === "Other" && (
              <div>
                <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">Custom Category</label>
                <input
                  value={form.customCategory}
                  onChange={(e) => set("customCategory", e.target.value)}
                  placeholder="e.g. Ikkat, Jamdani..."
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-sm text-neutral-100 focus:outline-none focus:border-amber-500"
                />
              </div>
            )}
          </div>

          <ProductTagsFields
            productType={form.productType}
            weddingEvents={form.weddingEvents}
            onTypeChange={(v) => set("productType", v)}
            onEventsChange={(v) => set("weddingEvents", v)}
          />

          {/* Price & Stock */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">Price (₹)</label>
              <input
                type="number"
                value={form.price}
                onChange={(e) => set("price", e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-sm text-neutral-100 focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
                Original MRP (₹)
                <span className="ml-1 text-neutral-500 normal-case text-[10px]">for discount %</span>
              </label>
              <input
                type="number"
                value={form.originalPrice}
                onChange={(e) => set("originalPrice", e.target.value)}
                placeholder="e.g. 12999"
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-sm text-neutral-100 focus:outline-none focus:border-amber-500"
              />
              {form.price && form.originalPrice && Number(form.originalPrice) > Number(form.price) && (
                <p className="text-[10px] text-amber-500 mt-1">
                  {Math.round(((Number(form.originalPrice) - Number(form.price)) / Number(form.originalPrice)) * 100)}% discount
                </p>
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">Stock</label>
              <input
                type="number"
                value={form.stock}
                onChange={(e) => set("stock", e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-sm text-neutral-100 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* V1 Specs */}
          <div className="grid grid-cols-2 gap-4 border-t border-neutral-800 pt-5 mt-2">
            <h3 className="col-span-2 text-sm font-bold text-amber-100 mb-2">Product Specifications</h3>
            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">SKU</label>
              <input
                value={form.sku}
                onChange={(e) => set("sku", e.target.value)}
                placeholder="e.g. SAPP01AC3588"
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-sm text-neutral-100 focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">Occasion</label>
              <input
                value={form.occasion}
                onChange={(e) => set("occasion", e.target.value)}
                placeholder="e.g. Festive Wear"
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-sm text-neutral-100 focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">Wash Care</label>
              <input
                value={form.washCare}
                onChange={(e) => set("washCare", e.target.value)}
                placeholder="e.g. Dry Clean"
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-sm text-neutral-100 focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">Craft</label>
              <input
                value={form.craft}
                onChange={(e) => set("craft", e.target.value)}
                placeholder="e.g. Woven"
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-sm text-neutral-100 focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">Saree Dimension</label>
              <input
                value={form.sareeDimension}
                onChange={(e) => set("sareeDimension", e.target.value)}
                placeholder="e.g. 5.3 m x 1.1 m"
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-sm text-neutral-100 focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">Blouse Type</label>
              <input
                value={form.blouseType}
                onChange={(e) => set("blouseType", e.target.value)}
                placeholder="e.g. Unstitched Blouse Piece"
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-sm text-neutral-100 focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">Blouse Dimension</label>
              <input
                value={form.blouseDimension}
                onChange={(e) => set("blouseDimension", e.target.value)}
                placeholder="e.g. 70 cm x 1.1 m"
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-sm text-neutral-100 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Product photos (minimum 3) */}
          <ProductImagesField
            images={form.images}
            onChange={(imgs) => set("images", imgs)}
            showToast={showToast}
          />

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-sm text-neutral-100 focus:outline-none focus:border-amber-500 resize-none"
            />
          </div>

          {/* Colors */}
          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-2">
              Available Colors <span className="text-neutral-500 normal-case">(click to toggle)</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {SAREE_COLORS.map((color) => {
                const active = form.colors.includes(color.hex);
                return (
                  <button
                    key={color.hex}
                    type="button"
                    onClick={() => toggleColor(color.hex)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs border transition-all ${
                      active
                        ? "border-amber-500 text-amber-200 bg-amber-950/40"
                        : "border-neutral-700 text-neutral-400 hover:border-neutral-500"
                    }`}
                    title={color.label}
                  >
                    <span
                      className="w-3 h-3 rounded-full flex-shrink-0 border border-white/20"
                      style={{ backgroundColor: color.hex }}
                    />
                    {color.label}
                  </button>
                );
              })}
              
              {/* Display Custom Colors */}
              {form.colors.filter(c => !c.startsWith("#")).map(customColor => (
                <button
                  key={customColor}
                  type="button"
                  onClick={() => set("colors", form.colors.filter((c) => c !== customColor))}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs border transition-all border-amber-500 text-amber-200 bg-amber-950/40"
                >
                  <span className="material-symbols-outlined text-[10px]">close</span>
                  {customColor}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 mt-3">
              <input
                type="text"
                placeholder="Add custom color name..."
                value={(form as any).customColorText || ""}
                onChange={(e) => set("customColorText", e.target.value)}
                className="bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-1.5 text-xs text-neutral-100 focus:outline-none focus:border-amber-500"
              />
              <button
                type="button"
                onClick={() => {
                  const text = (form as any).customColorText;
                  if (text && text.trim() && !form.colors.includes(text.trim())) {
                    set("colors", [...form.colors, text.trim()]);
                    set("customColorText", "");
                  }
                }}
                className="px-3 py-1.5 bg-neutral-800 text-amber-400 text-xs rounded-lg hover:bg-neutral-700 transition-colors"
              >
                Add Color
              </button>
            </div>

            {form.colors.length > 0 && (
              <p className="text-[10px] text-neutral-500 mt-2">
                Selected: {form.colors.map((h) => SAREE_COLORS.find((c) => c.hex === h)?.label || h).join(", ")}
              </p>
            )}
          </div>

          {/* Similar Pieces */}
          {otherProducts.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-2">
                Similar Pieces <span className="text-neutral-500 normal-case">(select related products)</span>
              </label>
              <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
                {otherProducts.map((p) => {
                  const pid = getId(p);
                  const checked = form.similarPieces.includes(pid);
                  return (
                    <label
                      key={pid}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-colors ${
                        checked ? "bg-amber-950/30 border border-amber-700/40" : "bg-neutral-800/50 hover:bg-neutral-800"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSimilar(pid)}
                        className="accent-amber-500"
                      />
                      <img
                        src={p.image || "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=60"}
                        alt={p.name}
                        className="w-8 h-8 object-cover rounded"
                      />
                      <span className="text-xs text-neutral-200 line-clamp-1 flex-1">{p.name}</span>
                      <span className="text-xs text-amber-400">₹{Number(p.price).toLocaleString("en-IN")}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* Visibility */}
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="editDraft"
              checked={form.status === "draft"}
              onChange={(e) => set("status", e.target.checked ? "draft" : "active")}
              className="w-4 h-4 accent-amber-500"
            />
            <label htmlFor="editDraft" className="text-sm text-neutral-300 cursor-pointer">
              Draft — hide from the store until I publish
            </label>
          </div>

          {/* Best Seller */}
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="editBestSeller"
              checked={form.isBestSeller}
              onChange={(e) => set("isBestSeller", e.target.checked)}
              className="w-4 h-4 accent-amber-500"
            />
            <label htmlFor="editBestSeller" className="text-sm text-amber-200 cursor-pointer">Mark as Best Seller</label>
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-6 border-t border-neutral-800">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-xl text-sm transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-2.5 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white rounded-xl text-sm font-semibold transition-colors"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}

// ── CSV helpers ───────────────────────────────────────────────────────────────
const CSV_COLUMNS = ["id", "sku", "name", "category", "price", "originalPrice", "stock", "status"] as const;

function csvEscape(v: unknown) {
  const str = v === undefined || v === null ? "" : String(v);
  return /[",\n\r]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;
  const src = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === '"' && src[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') inQuotes = false;
      else cell += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((c) => c.trim() !== "")) rows.push(row);
      row = [];
    } else cell += ch;
  }
  row.push(cell);
  if (row.some((c) => c.trim() !== "")) rows.push(row);
  return rows;
}

const LOW_STOCK = 3;

// Click, type the exact number, press Enter (or click away) to save. Escape cancels.
function StockInput({ value, label, tone, onCommit }: { value: number; label: string; tone: string; onCommit: (n: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null); // null = not editing
  const cancelled = useRef(false);
  return (
    <input
      type="text"
      inputMode="numeric"
      aria-label={label}
      title="Type a number and press Enter"
      value={draft ?? String(value)}
      onFocus={(e) => {
        cancelled.current = false;
        setDraft(String(value));
        e.target.select(); // typing replaces the old number
      }}
      onChange={(e) => setDraft(e.target.value.replace(/\D/g, "").slice(0, 6))}
      onKeyDown={(e) => {
        if (e.key === "Escape") cancelled.current = true;
        if (e.key === "Enter" || e.key === "Escape") e.currentTarget.blur();
      }}
      onBlur={() => {
        if (!cancelled.current && draft) onCommit(Number(draft));
        setDraft(null);
      }}
      className={`w-16 h-8 px-1 text-center rounded-lg text-sm font-semibold border cursor-text focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 ${tone}`}
    />
  );
}
type Filter = "all" | "low" | "out" | "draft";

// ── Main ProductsTab ──────────────────────────────────────────────────────────
export default function ProductsTab({
  products,
  loading,
  onRefresh,
  onAddProduct,
  onSeedProducts,
  showToast,
}: Props) {
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkValue, setBulkValue] = useState("");
  const [busy, setBusy] = useState(false);
  // Optimistic stock overrides so +/- feels instant
  const [stockOverride, setStockOverride] = useState<Record<string, number>>({});
  // Per product: requests run one after another, so fast clicks can't arrive out of order
  const stockQueue = useRef<Record<string, { tail: Promise<void>; pending: number; saved: number }>>({});
  const fileRef = useRef<HTMLInputElement>(null);
  const getId = (p: Product) => (p._id || p.id) as string;
  const stockOf = (p: Product) => stockOverride[getId(p)] ?? p.stock;

  const counts = useMemo(() => {
    let low = 0, out = 0, draft = 0;
    for (const p of products) {
      const st = stockOverride[getId(p)] ?? p.stock;
      if (st <= 0) out++;
      else if (st <= LOW_STOCK) low++;
      if (p.status === "draft") draft++;
    }
    return { all: products.length, low, out, draft };
  }, [products, stockOverride]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const st = stockOverride[getId(p)] ?? p.stock;
      if (filter === "low" && !(st > 0 && st <= LOW_STOCK)) return false;
      if (filter === "out" && st > 0) return false;
      if (filter === "draft" && p.status !== "draft") return false;
      if (!q) return true;
      return [p.name, p.sku, p.category, p.slug].some((f) => (f || "").toLowerCase().includes(q));
    });
  }, [products, search, filter, stockOverride]);

  const toggleBestSeller = async (product: Product) => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/products/${getId(product)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isBestSeller: !product.isBestSeller }),
      });
      if (res.ok) {
        showToast(`Updated Best Seller status for ${product.name}`);
        onRefresh();
      }
    } catch {
      showToast("Error updating product", "error");
    }
  };

  const handleDelete = async (product: Product) => {
    if (!confirm(`Delete "${product.name}"?`)) return;
    try {
      const res = await fetch(`${BACKEND_URL}/api/products/${getId(product)}`, { method: "DELETE" });
      if (res.ok) {
        showToast("Product deleted successfully");
        onRefresh();
      }
    } catch {
      showToast("Failed to delete product", "error");
    }
  };

  // ── Stock ──
  const changeStock = (p: Product, body: { delta?: number; set?: number }) => {
    const id = getId(p);
    const prev = stockOf(p);
    const next = body.set !== undefined ? Math.max(0, body.set) : Math.max(0, prev + (body.delta || 0));
    if (next === prev) return;
    setStockOverride((o) => ({ ...o, [id]: next }));

    const queue = (stockQueue.current[id] ??= { tail: Promise.resolve(), pending: 0, saved: prev });
    if (queue.pending === 0) queue.saved = prev;
    queue.pending += 1;
    queue.tail = queue.tail.then(async () => {
      try {
        const res = await fetch(`${BACKEND_URL}/api/products/${id}/stock`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error();
        queue.saved = (await res.json()).stock;
        if (body.set !== undefined) showToast(`Stock set to ${queue.saved}`);
      } catch {
        showToast("Could not update stock", "error");
      }
      queue.pending -= 1;
      // Show the server's number once the last click has been saved
      if (queue.pending === 0) setStockOverride((o) => ({ ...o, [id]: queue.saved }));
    });
  };

  // ── Duplicate ──
  const handleDuplicate = async (p: Product) => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/products/${getId(p)}/duplicate`, { method: "POST" });
      if (!res.ok) throw new Error();
      const copy = await res.json();
      showToast("Copy created as a draft — update the details and publish.");
      onRefresh();
      setEditingProduct({ ...copy, id: copy._id });
    } catch {
      showToast("Could not duplicate product", "error");
    }
  };

  // ── Selection & bulk ──
  const toggleSelect = (id: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const allVisibleSelected = visible.length > 0 && visible.every((p) => selected.has(getId(p)));
  const toggleSelectAll = () =>
    setSelected(allVisibleSelected ? new Set() : new Set(visible.map(getId)));

  const runBulk = async (build: (p: Product) => Record<string, unknown>, okMsg: string) => {
    const targets = products.filter((p) => selected.has(getId(p)));
    if (targets.length === 0) return;
    setBusy(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/products/bulk-update`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates: targets.map((p) => ({ id: getId(p), ...build(p) })) }),
      });
      if (!res.ok) throw new Error();
      const r = await res.json();
      showToast(`${okMsg} (${r.updated} product${r.updated === 1 ? "" : "s"})`);
      setSelected(new Set());
      setBulkValue("");
      setStockOverride({});
      onRefresh();
    } catch {
      showToast("Bulk update failed", "error");
    } finally {
      setBusy(false);
    }
  };

  const bulkSetStock = () => {
    const n = Math.floor(Number(bulkValue));
    if (bulkValue.trim() === "" || !Number.isFinite(n) || n < 0) return showToast("Enter a valid stock number", "error");
    runBulk(() => ({ stock: n }), `Stock set to ${n}`);
  };
  const bulkAddStock = (sign: 1 | -1) => {
    const n = Math.floor(Number(bulkValue));
    if (bulkValue.trim() === "" || !Number.isFinite(n) || n <= 0) return showToast("Enter a quantity above 0", "error");
    runBulk(() => ({ stockDelta: sign * n }), sign > 0 ? `Added ${n} to stock` : `Removed ${n} from stock`);
  };

  // ── CSV ──
  const exportCsv = () => {
    const lines = [CSV_COLUMNS.join(",")].concat(
      products.map((p) =>
        [getId(p), p.sku, p.name, p.category, p.price, p.originalPrice, stockOf(p), p.status || "active"]
          .map(csvEscape)
          .join(",")
      )
    );
    const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `products-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const importCsv = async (file: File) => {
    const rows = parseCsv(await file.text());
    if (rows.length < 2) return showToast("CSV is empty", "error");
    const header = rows[0].map((h) => h.trim().toLowerCase());
    const col = (name: string) => header.indexOf(name.toLowerCase());
    const idx = {
      id: col("id"), sku: col("sku"), slug: col("slug"),
      stock: col("stock"), price: col("price"), originalPrice: col("originalprice"), status: col("status"),
    };
    if (idx.id < 0 && idx.sku < 0 && idx.slug < 0)
      return showToast("CSV needs an id, sku or slug column to match products", "error");
    if (idx.stock < 0 && idx.price < 0 && idx.originalPrice < 0 && idx.status < 0)
      return showToast("CSV needs at least one of: stock, price, originalPrice, status", "error");

    const get = (r: string[], i: number) => (i >= 0 ? (r[i] ?? "").trim() : "");
    const updates = rows.slice(1).map((r) => {
      const u: Record<string, unknown> = {};
      if (get(r, idx.id)) u.id = get(r, idx.id);
      if (get(r, idx.sku)) u.sku = get(r, idx.sku);
      if (get(r, idx.slug)) u.slug = get(r, idx.slug);
      if (get(r, idx.stock) !== "") u.stock = get(r, idx.stock);
      if (get(r, idx.price) !== "") u.price = get(r, idx.price);
      if (get(r, idx.originalPrice) !== "") u.originalPrice = get(r, idx.originalPrice);
      if (get(r, idx.status)) u.status = get(r, idx.status).toLowerCase();
      return u;
    });
    if (!confirm(`Apply changes from ${updates.length} CSV row(s)? This overwrites stock/prices for matching products.`)) return;
    setBusy(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/products/bulk-update`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates }),
      });
      const r = await res.json();
      if (!res.ok) throw new Error(r.message);
      const extra = [
        r.notFound?.length ? `${r.notFound.length} not found` : "",
        r.invalid?.length ? `${r.invalid.length} skipped` : "",
      ].filter(Boolean).join(", ");
      showToast(`Imported: ${r.updated} updated${extra ? ` · ${extra}` : ""}`, r.updated ? "success" : "error");
      setStockOverride({});
      onRefresh();
    } catch (e) {
      showToast(e instanceof Error && e.message ? e.message : "Import failed", "error");
    } finally {
      setBusy(false);
    }
  };

  const chip = (key: Filter, label: string, n: number, tone = "") => (
    <button
      key={key}
      onClick={() => setFilter(key)}
      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
        filter === key
          ? "bg-amber-600 border-amber-500 text-white"
          : `bg-neutral-900 border-neutral-700 hover:border-neutral-500 ${tone || "text-neutral-300"}`
      }`}
    >
      {label} <span className="opacity-70">{n}</span>
    </button>
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-serif font-bold text-amber-100">Saree Catalog</h2>
          <p className="text-sm text-neutral-400">Update stock in one click, search, filter and bulk-edit.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={exportCsv} className="px-3 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-medium rounded-xl border border-neutral-700">
            Export CSV
          </button>
          <button onClick={() => fileRef.current?.click()} disabled={busy} className="px-3 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-medium rounded-xl border border-neutral-700 disabled:opacity-50">
            Import CSV
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) importCsv(f);
              e.target.value = "";
            }}
          />
          <button onClick={onAddProduct} className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-white text-sm font-medium rounded-xl shadow-lg transition-all">
            + Add New Saree
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20 text-neutral-400 animate-pulse">Loading products...</div>
      ) : products.length === 0 ? (
        <div className="bg-neutral-900/50 border border-neutral-800 rounded-2xl p-12 text-center">
          <p className="text-neutral-400 mb-4">No saree products found in database.</p>
          <button onClick={onSeedProducts} className="px-6 py-2.5 bg-amber-700 hover:bg-amber-600 text-white text-sm font-semibold rounded-xl">
            Seed 10 Sample Sarees
          </button>
        </div>
      ) : (
        <>
          {/* Search + filters */}
          <div className="flex flex-col md:flex-row gap-3 md:items-center mb-4">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, SKU, category…"
              className="md:w-72 bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2 text-sm text-neutral-100 focus:outline-none focus:border-amber-500"
            />
            <div className="flex flex-wrap gap-2">
              {chip("all", "All", counts.all)}
              {chip("low", `Low stock (≤${LOW_STOCK})`, counts.low, "text-amber-300")}
              {chip("out", "Sold out", counts.out, "text-rose-300")}
              {chip("draft", "Drafts", counts.draft)}
            </div>
            <label className="md:ml-auto flex items-center gap-2 text-xs text-neutral-400 cursor-pointer">
              <input type="checkbox" checked={allVisibleSelected} onChange={toggleSelectAll} className="accent-amber-500" />
              Select all shown ({visible.length})
            </label>
          </div>

          {/* Bulk bar */}
          {selected.size > 0 && (
            <div className="sticky top-2 z-20 mb-4 flex flex-wrap items-center gap-2 bg-neutral-900 border border-amber-700/50 rounded-xl px-4 py-3 shadow-xl">
              <span className="text-sm text-amber-200 font-semibold mr-2">{selected.size} selected</span>
              <input
                type="number"
                min={0}
                value={bulkValue}
                onChange={(e) => setBulkValue(e.target.value)}
                placeholder="Qty"
                className="w-20 bg-neutral-950 border border-neutral-700 rounded-lg px-2 py-1.5 text-sm text-neutral-100 focus:outline-none focus:border-amber-500"
              />
              <button disabled={busy} onClick={bulkSetStock} className="text-xs px-3 py-1.5 rounded-lg bg-neutral-800 border border-neutral-700 text-neutral-200 hover:bg-neutral-700 disabled:opacity-50">Set stock</button>
              <button disabled={busy} onClick={() => bulkAddStock(1)} className="text-xs px-3 py-1.5 rounded-lg bg-neutral-800 border border-neutral-700 text-neutral-200 hover:bg-neutral-700 disabled:opacity-50">+ Add</button>
              <button disabled={busy} onClick={() => bulkAddStock(-1)} className="text-xs px-3 py-1.5 rounded-lg bg-neutral-800 border border-neutral-700 text-neutral-200 hover:bg-neutral-700 disabled:opacity-50">− Remove</button>
              <span className="w-px h-5 bg-neutral-700 mx-1" />
              <button disabled={busy} onClick={() => runBulk(() => ({ stock: 0 }), "Marked sold out")} className="text-xs px-3 py-1.5 rounded-lg bg-rose-950/50 border border-rose-800 text-rose-300 hover:bg-rose-900/50 disabled:opacity-50">Mark sold out</button>
              <button disabled={busy} onClick={() => runBulk(() => ({ status: "active" }), "Published")} className="text-xs px-3 py-1.5 rounded-lg bg-neutral-800 border border-neutral-700 text-neutral-200 hover:bg-neutral-700 disabled:opacity-50">Publish</button>
              <button disabled={busy} onClick={() => runBulk(() => ({ status: "draft" }), "Moved to drafts")} className="text-xs px-3 py-1.5 rounded-lg bg-neutral-800 border border-neutral-700 text-neutral-200 hover:bg-neutral-700 disabled:opacity-50">Unpublish</button>
              <button onClick={() => setSelected(new Set())} className="ml-auto text-xs text-neutral-400 hover:text-neutral-200">Clear</button>
            </div>
          )}

          {visible.length === 0 ? (
            <div className="text-center py-16 text-neutral-500 text-sm">No products match this filter.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {visible.map((p) => {
                const id = getId(p);
                const st = stockOf(p);
                const isOut = st <= 0;
                const isLow = !isOut && st <= LOW_STOCK;
                const isDraft = p.status === "draft";
                return (
                  <div
                    key={id}
                    className={`bg-neutral-900 border rounded-2xl overflow-hidden shadow-xl transition-all flex flex-col justify-between ${
                      selected.has(id) ? "border-amber-500" : "border-neutral-800/80 hover:border-amber-700/50"
                    }`}
                  >
                    <div>
                      <div className="relative h-56 bg-neutral-950 overflow-hidden group">
                        <img
                          src={p.image || "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800"}
                          alt={p.name}
                          className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${isOut ? "grayscale opacity-70" : ""}`}
                        />
                        <input
                          type="checkbox"
                          checked={selected.has(id)}
                          onChange={() => toggleSelect(id)}
                          aria-label={`Select ${p.name}`}
                          className="absolute top-3 left-3 w-5 h-5 accent-amber-500"
                        />
                        <div className="absolute bottom-3 left-3 bg-neutral-950/80 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold text-amber-300 border border-amber-500/20">
                          {p.category}
                        </div>
                        <div className="absolute top-3 right-3 flex flex-col items-end gap-1.5">
                          {isDraft && <span className="bg-neutral-700 text-neutral-100 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase">Draft</span>}
                          {isOut && <span className="bg-rose-700 text-white px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase">Sold out</span>}
                          {isLow && <span className="bg-amber-500 text-black px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase">Low stock</span>}
                          {p.isBestSeller && <span className="bg-gradient-to-r from-amber-500 to-rose-600 text-white px-3 py-1 rounded-full text-xs font-bold shadow-md">★ Best Seller</span>}
                        </div>
                      </div>

                      <div className="p-5">
                        <h3 className="text-lg font-serif font-bold text-neutral-100 mb-1">{p.name}</h3>
                        {p.sku && <p className="text-[10px] text-neutral-500 mb-1">SKU {p.sku}</p>}
                        <p className="text-xs text-neutral-400 line-clamp-2 mb-3">{p.description}</p>

                        {p.colors && p.colors.length > 0 && (
                          <div className="flex items-center gap-1.5 mb-3">
                            {p.colors.map((hex) => (
                              <span key={hex} className="w-4 h-4 rounded-full border border-white/20 flex-shrink-0" style={{ backgroundColor: hex }} title={hex} />
                            ))}
                          </div>
                        )}

                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xl font-bold text-amber-400">₹{Number(p.price).toLocaleString("en-IN")}</span>

                          {/* Inline stock stepper */}
                          <div className="flex items-center gap-1">
                            <span className="text-[11px] text-neutral-400 mr-1">Stock</span>
                            <button
                              onClick={() => changeStock(p, { delta: -1 })}
                              disabled={isOut}
                              aria-label="Decrease stock"
                              className="w-8 h-8 rounded-lg bg-neutral-800 border border-neutral-700 text-neutral-200 hover:bg-neutral-700 disabled:opacity-30 active:scale-95 transition"
                            >
                              −
                            </button>
                            <StockInput
                              value={st}
                              label={`Stock for ${p.name}`}
                              tone={isOut ? "text-rose-300 border-rose-800 bg-rose-950/40" : isLow ? "text-amber-300 border-amber-700 bg-amber-950/30" : "text-neutral-100 border-neutral-600 bg-neutral-950"}
                              onCommit={(n) => changeStock(p, { set: n })}
                            />
                            <button
                              onClick={() => changeStock(p, { delta: 1 })}
                              aria-label="Increase stock"
                              className="w-8 h-8 rounded-lg bg-neutral-800 border border-neutral-700 text-neutral-200 hover:bg-neutral-700 active:scale-95 transition"
                            >
                              +
                            </button>
                          </div>
                        </div>
                        <div className="flex justify-end mt-2">
                          <button
                            onClick={() => changeStock(p, { set: 0 })}
                            disabled={isOut}
                            className="text-[11px] text-rose-400 hover:text-rose-300 hover:underline disabled:opacity-30 disabled:no-underline"
                          >
                            Mark sold out
                          </button>
                        </div>

                        {p.similarPieces && p.similarPieces.length > 0 && (
                          <p className="text-[10px] text-neutral-600 mt-1">
                            {p.similarPieces.length} similar piece{p.similarPieces.length > 1 ? "s" : ""} linked
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="p-5 pt-0 flex items-center justify-between border-t border-neutral-800/60 mt-4 gap-2 flex-wrap">
                      <button
                        onClick={() => toggleBestSeller(p)}
                        className={`text-xs px-3 py-1.5 rounded-lg font-medium border transition-all ${
                          p.isBestSeller
                            ? "bg-amber-950/60 border-amber-600 text-amber-300 hover:bg-amber-900/60"
                            : "bg-neutral-800 border-neutral-700 text-neutral-300 hover:bg-neutral-700"
                        }`}
                      >
                        {p.isBestSeller ? "★ Best Seller" : "Set Best Seller"}
                      </button>
                      <button
                        onClick={() => setEditingProduct(p)}
                        className="text-xs px-3 py-1.5 rounded-lg font-medium bg-neutral-800 border border-neutral-700 text-neutral-300 hover:bg-amber-950/40 hover:border-amber-700 hover:text-amber-300 transition-all"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDuplicate(p)}
                        className="text-xs px-3 py-1.5 rounded-lg font-medium bg-neutral-800 border border-neutral-700 text-neutral-300 hover:bg-neutral-700 transition-all"
                      >
                        Duplicate
                      </button>
                      <button onClick={() => handleDelete(p)} className="text-xs text-rose-400 hover:text-rose-300 hover:underline">
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {editingProduct && (
        <EditModal
          product={editingProduct}
          allProducts={products}
          onClose={() => setEditingProduct(null)}
          onSaved={() => { setStockOverride({}); onRefresh(); }}
          showToast={showToast}
        />
      )}
    </div>
  );
}
