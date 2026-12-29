"use client";

import React, { useCallback, useEffect, useState } from "react";
import { adminFetch } from "@/lib/adminApi";
import { withoutGeminiMark } from "@/lib/geminiWatermark";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
export const input = "w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-sm text-neutral-100 focus:outline-none focus:border-amber-500";
export const button = "px-3 py-2 rounded-lg border border-neutral-700 bg-neutral-800 text-xs font-semibold text-amber-300 hover:bg-neutral-700 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed";

export interface Picked {
  url: string;
  publicId?: string;
  width?: number;
  height?: number;
}

/** A grid of the pictures already in Cloudinary, including product photos. */
function Library({ onPick, onClose }: { onPick: (image: Picked) => void; onClose: () => void }) {
  const [images, setImages] = useState<Picked[]>([]);
  const [next, setNext] = useState<string | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  const load = useCallback(async (cursor?: string) => {
    setState("loading");
    try {
      const res = await adminFetch(`${BACKEND_URL}/api/admin/images${cursor ? `?next=${encodeURIComponent(cursor)}` : ""}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setImages((old) => (cursor ? [...old, ...data.images] : data.images));
      setNext(data.next);
      setState("ready");
    } catch {
      setState("error");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  return (
    <div className="fixed inset-0 z-[80] bg-black/70 flex items-center justify-center p-4" role="dialog" aria-label="Your uploaded images">
      <div className="w-full max-w-3xl max-h-[85vh] flex flex-col rounded-xl bg-neutral-900 border border-neutral-700">
        <div className="flex items-center justify-between p-4 border-b border-neutral-800">
          <h4 className="font-semibold text-amber-100">Choose from uploaded images</h4>
          <button type="button" onClick={onClose} className={button}>Close</button>
        </div>
        <div className="overflow-y-auto p-4">
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
            {images.map((image) => (
              <button key={image.publicId} type="button" onClick={() => { onPick(image); onClose(); }} title={image.publicId} className="aspect-square rounded-lg overflow-hidden border border-neutral-700 hover:border-amber-400 bg-neutral-950 cursor-pointer">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image.url.replace("/image/upload/", "/image/upload/f_auto,q_auto,w_300/")} alt={image.publicId} loading="lazy" className="w-full h-full object-contain" />
              </button>
            ))}
          </div>
          {state === "loading" && <p className="text-sm text-neutral-400 mt-3">Loading…</p>}
          {state === "error" && <p className="text-sm text-rose-400 mt-3">Could not load your images. Close and try again.</p>}
          {state === "ready" && !images.length && <p className="text-sm text-neutral-400">No images uploaded yet.</p>}
          {state === "ready" && next && <button type="button" onClick={() => load(next)} className={`${button} mt-4`}>Load more</button>}
        </div>
      </div>
    </div>
  );
}

/** Set a picture by choosing an uploaded one, uploading from the computer, or pasting its Cloudinary link. */
export default function ImageField({ url, cloudName, onChange }: { url: string; cloudName: string; onChange: (image: Picked) => void }) {
  const [library, setLibrary] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [broken, setBroken] = useState("");
  const wrongHost = url && cloudName && !url.startsWith(`https://res.cloudinary.com/${cloudName}/image/upload/`);

  const upload = async (original: File) => {
    setError("");
    setBusy(true);
    try {
      // The same Gemini sparkle removal as product photos
      const file = await withoutGeminiMark(original);
      if (file.size > 4 * 1024 * 1024) throw new Error("Images must be 4 MB or smaller.");
      const body = new FormData();
      body.append("image", file);
      const res = await adminFetch(`${BACKEND_URL}/api/admin/upload`, { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      onChange(data);
    } catch (err) {
      setError((err as Error).message || "Upload failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setLibrary(true)} className={button}>Choose from uploaded images</button>
        <label className={button}>
          {busy ? "Uploading…" : "Upload from computer"}
          <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={busy} className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = ""; }} />
        </label>
        {url && <button type="button" onClick={() => onChange({ url: "", publicId: "" })} className={button}>Remove image</button>}
      </div>
      <input value={url} onChange={(e) => onChange({ url: e.target.value.trim() })} placeholder="…or paste a Cloudinary link" aria-label="Cloudinary image link" className={input} />
      {(error || wrongHost || (url && broken === url)) && (
        <p role="alert" className="text-xs text-rose-400">
          {error || (wrongHost ? "Only images from your own Cloudinary account can be used." : "This image could not be loaded. Check the link.")}
        </p>
      )}
      {url && !wrongHost && (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={url} src={url} alt="Preview" className="max-h-40 rounded-lg border border-neutral-800" onError={() => setBroken(url)}
          onLoad={(e) => onChange({ url, width: e.currentTarget.naturalWidth, height: e.currentTarget.naturalHeight })} />
      )}
      {library && <Library onPick={onChange} onClose={() => setLibrary(false)} />}
    </div>
  );
}
