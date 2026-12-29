"use client";

import { adminFetch } from "@/lib/adminApi";
import React, { useRef, useState } from "react";
import { withoutGeminiMark } from "@/lib/geminiWatermark";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

export const MIN_PRODUCT_IMAGES = 3;
const MAX_PRODUCT_IMAGES = 10;

interface Props {
  images: string[];
  onChange: (images: string[]) => void;
  showToast: (msg: string, type?: "success" | "error") => void;
}

// Shrink big phone photos in the browser before upload (faster, cheaper).
async function compress(file: File, maxSide = 1600, quality = 0.85): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = reject;
    r.readAsDataURL(file);
  });
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = dataUrl;
    });
    const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", quality);
  } catch {
    return dataUrl; // fall back to the original if the browser can't decode it
  }
}

async function uploadOne(file: File): Promise<string> {
  // Cleaned at full size: shrinking first would move and resize the sparkle.
  const image = await compress(await withoutGeminiMark(file));
  const res = await adminFetch(`${BACKEND_URL}/api/upload`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ image, folder: "sanskriti_products" }),
  });
  if (!res.ok) throw new Error("upload failed");
  const data = await res.json();
  if (!data.url) throw new Error("no url returned");
  return data.url as string;
}

export default function ProductImagesField({ images, onChange, showToast }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState(0); // uploads in flight
  const [dragOver, setDragOver] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const count = images.length;
  const enough = count >= MIN_PRODUCT_IMAGES;

  const addFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
    if (files.length === 0) return;
    const room = MAX_PRODUCT_IMAGES - count;
    if (room <= 0) {
      showToast(`Maximum ${MAX_PRODUCT_IMAGES} images per product.`, "error");
      return;
    }
    const batch = files.slice(0, room);
    if (files.length > room) showToast(`Only ${room} more image(s) allowed; extra files skipped.`, "error");

    setPending((n) => n + batch.length);
    // Upload in parallel, keep the order the files were chosen in.
    const results = await Promise.all(
      batch.map(async (f) => {
        try {
          return await uploadOne(f);
        } catch {
          return null;
        } finally {
          setPending((n) => n - 1);
        }
      })
    );
    const urls = results.filter((u): u is string => !!u);
    if (urls.length < batch.length) showToast(`${batch.length - urls.length} image(s) failed to upload.`, "error");
    if (urls.length) onChange([...images, ...urls]);
  };

  const remove = (i: number) => onChange(images.filter((_, idx) => idx !== i));

  const move = (from: number, to: number) => {
    if (from === to || to < 0 || to >= images.length) return;
    const next = [...images];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider">
          Product Photos *
        </label>
        <span
          className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
            enough ? "bg-emerald-950/60 text-emerald-400" : "bg-red-950/60 text-red-400"
          }`}
        >
          {count} / {MIN_PRODUCT_IMAGES} minimum
        </span>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (dragIndex === null) setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (dragIndex === null && e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={`cursor-pointer rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors ${
          dragOver ? "border-amber-500 bg-amber-950/20" : "border-neutral-700 hover:border-neutral-500 bg-neutral-950"
        }`}
      >
        <span className="material-symbols-outlined text-3xl text-amber-400">add_photo_alternate</span>
        <p className="text-sm text-neutral-200 mt-1">
          {pending > 0 ? `Uploading ${pending} photo${pending > 1 ? "s" : ""}…` : "Drop photos here or click to choose"}
        </p>
        <p className="text-[11px] text-neutral-500 mt-0.5">
          Add at least {MIN_PRODUCT_IMAGES} (front, pallu, blouse piece). You can select several at once.
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files) addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {(images.length > 0 || pending > 0) && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mt-3">
          {images.map((url, i) => (
            <div
              key={url}
              draggable
              onDragStart={() => setDragIndex(i)}
              onDragEnd={() => setDragIndex(null)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (dragIndex !== null) move(dragIndex, i);
                setDragIndex(null);
              }}
              className={`relative group aspect-[3/4] rounded-lg overflow-hidden border bg-neutral-950 ${
                i === 0 ? "border-amber-500" : "border-neutral-800"
              } ${dragIndex === i ? "opacity-40" : ""}`}
            >
              <img src={url} alt={`Photo ${i + 1}`} className="w-full h-full object-contain" />
              {i === 0 && (
                <span className="absolute top-1 left-1 bg-amber-500 text-black text-[9px] font-bold uppercase px-1.5 py-0.5 rounded">
                  Cover
                </span>
              )}
              <div className="absolute inset-x-0 bottom-0 flex justify-between gap-1 p-1 bg-gradient-to-t from-black/80 to-transparent opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                {i !== 0 ? (
                  <button
                    type="button"
                    onClick={() => move(i, 0)}
                    className="text-[10px] px-1.5 py-0.5 rounded bg-neutral-800/90 text-amber-300 hover:bg-neutral-700"
                  >
                    Make cover
                  </button>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={() => remove(i)}
                  aria-label="Remove photo"
                  className="text-[10px] px-1.5 py-0.5 rounded bg-red-900/90 text-red-100 hover:bg-red-800"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
          {Array.from({ length: pending }).map((_, i) => (
            <div
              key={`pending-${i}`}
              className="aspect-[3/4] rounded-lg border border-neutral-800 bg-neutral-900 animate-pulse flex items-center justify-center text-[10px] text-neutral-500"
            >
              Uploading…
            </div>
          ))}
        </div>
      )}
      {images.length > 1 && (
        <p className="text-[10px] text-neutral-500 mt-2">Drag photos to reorder. The first photo is the cover shown in listings.</p>
      )}
    </div>
  );
}
