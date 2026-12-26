"use client";

import { useCallback, useEffect, useState } from "react";
import { withoutGeminiMark } from "@/lib/geminiWatermark";
import { isVideo, videoSources, withDefaults, type HomeSections } from "@/lib/homeSections";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
const MAX_VIDEO_MB = 100;
const MAX_IMAGE_MB = 10;

interface Props {
  adminKey: string;
  showToast: (msg: string, type?: "success" | "error") => void;
}

const inputCls =
  "w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-base md:text-sm text-neutral-100 focus:outline-none focus:border-amber-500";

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="block text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mb-1">{label}</span>
      <input type="text" value={value} onChange={(e) => onChange(e.target.value)} className={inputCls} />
    </label>
  );
}

export default function HomeSectionsTab({ adminKey, showToast }: Props) {
  // null until loaded, so a failed load can never be saved over the live sections.
  const [data, setData] = useState<HomeSections | null>(null);
  const [failed, setFailed] = useState(false);
  const [uploading, setUploading] = useState(0);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    fetch(`${BACKEND_URL}/api/admin/home`, { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((saved) => setData(withDefaults(saved)))
      .catch(() => setFailed(true));
  }, []);

  useEffect(() => load(), [load]);

  const update = <K extends keyof HomeSections>(list: K, index: number, patch: Partial<HomeSections[K][number]>) =>
    setData((d) => d && { ...d, [list]: d[list].map((item, i) => (i === index ? { ...item, ...patch } : item)) });

  const setCategories = (change: (list: HomeSections["categories"]) => HomeSections["categories"]) =>
    setData((d) => d && { ...d, categories: change([...d.categories]) });

  const upload = async (file: File, done: (url: string) => void) => {
    const video = file.type.startsWith("video/");
    const limit = video ? MAX_VIDEO_MB : MAX_IMAGE_MB;
    if (file.size > limit * 1024 * 1024) {
      showToast(`That file is over ${limit} MB. Please choose a smaller one.`, "error");
      return;
    }
    setUploading((n) => n + 1);
    try {
      const signed = await fetch(`${BACKEND_URL}/api/upload/signature`, { method: "POST", headers: { "x-admin-key": adminKey } });
      if (!signed.ok) throw new Error("signature refused");
      const { cloudName, apiKey, folder, timestamp, signature } = await signed.json();
      const body = new FormData();
      const media = video ? file : await withoutGeminiMark(file);
      Object.entries({ file: media, api_key: apiKey, folder, timestamp, signature }).forEach(([k, v]) => body.append(k, v as string | Blob));
      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/${video ? "video" : "image"}/upload`, { method: "POST", body });
      if (!res.ok) throw new Error("upload refused");
      done((await res.json()).secure_url);
      showToast("Uploaded. Press Save to publish it.");
    } catch (error) {
      console.error(error);
      showToast("Upload failed", "error");
    } finally {
      setUploading((n) => n - 1);
    }
  };

  const save = async () => {
    if (!data) return;
    if ([...data.categories, ...data.promos].some((c) => !c.title.trim())) {
      showToast("Every tile and card needs a title.", "error");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/admin/home`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "x-admin-key": adminKey },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error();
      showToast("Homepage sections saved.");
    } catch {
      showToast("Could not save the homepage sections", "error");
    } finally {
      setSaving(false);
    }
  };

  const media = (url: string, onChange: (url: string) => void) => (
    <div className="space-y-2">
      <div className="aspect-[4/5] w-32 overflow-hidden rounded-lg border border-neutral-800 bg-neutral-950 flex items-center justify-center text-center text-[10px] text-neutral-500">
        {!url ? (
          <span className="p-2">Automatic: a matching product photo</span>
        ) : isVideo(url) ? (
          <video src={videoSources(url, 300).src} muted loop autoPlay playsInline className="w-full h-full object-cover" />
        ) : (
          <img src={url} alt="" className="w-full h-full object-cover" />
        )}
      </div>
      <label className="block w-32 cursor-pointer rounded-md border border-amber-500/30 bg-amber-900/30 px-2 py-1.5 text-center text-[11px] text-amber-200 focus-within:border-amber-400">
        Upload photo or video
        <input
          type="file"
          accept="image/*,video/*"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) upload(file, onChange);
            e.target.value = "";
          }}
        />
      </label>
      {url && (
        <button type="button" onClick={() => onChange("")} className="block w-32 text-[11px] text-rose-400 hover:underline">
          Remove media
        </button>
      )}
    </div>
  );

  if (failed) {
    return (
      <div className="text-sm text-neutral-300">
        <p className="mb-3">Could not load the homepage sections. Check that the backend is running the latest version.</p>
        <button type="button" onClick={() => { setFailed(false); load(); }} className="px-4 py-2 rounded-lg bg-amber-500 text-neutral-950 text-xs font-bold">Try again</button>
      </div>
    );
  }
  if (!data) return <p className="text-sm text-neutral-400">Loading…</p>;

  const move = (from: number, to: number) =>
    setCategories((list) => {
      const [item] = list.splice(from, 1);
      list.splice(to, 0, item);
      return list;
    });

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h2 className="text-2xl font-serif font-bold text-amber-100">Homepage Sections</h2>
        <p className="text-sm text-neutral-400 mt-1">The category tiles and the large cards. Changes go live after you press Save.</p>
      </div>

      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-neutral-200 uppercase tracking-wider">Large cards (left to right)</h3>
        {data.promos.map((promo, i) => (
          <div key={i} className="flex flex-col sm:flex-row gap-4 rounded-xl border border-neutral-800 bg-neutral-900 p-4">
            {media(promo.mediaUrl, (mediaUrl) => update("promos", i, { mediaUrl }))}
            <div className="flex-1 space-y-3">
              <Field label="Small label" value={promo.eyebrow} onChange={(eyebrow) => update("promos", i, { eyebrow })} />
              <Field label="Title" value={promo.title} onChange={(title) => update("promos", i, { title })} />
              <Field label="Text" value={promo.text} onChange={(text) => update("promos", i, { text })} />
              <Field label="Button text" value={promo.buttonLabel} onChange={(buttonLabel) => update("promos", i, { buttonLabel })} />
              <Field label="Opens page" value={promo.targetUrl} onChange={(targetUrl) => update("promos", i, { targetUrl })} />
            </div>
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-neutral-200 uppercase tracking-wider">Shop by Category tiles</h3>
        {data.categories.map((cat, i) => (
          <div key={i} className="flex flex-col sm:flex-row gap-4 rounded-xl border border-neutral-800 bg-neutral-900 p-4">
            {media(cat.mediaUrl, (mediaUrl) => update("categories", i, { mediaUrl }))}
            <div className="flex-1 space-y-3">
              <Field label="Name" value={cat.title} onChange={(title) => update("categories", i, { title })} />
              <Field label="Opens page" value={cat.targetUrl} onChange={(targetUrl) => update("categories", i, { targetUrl })} />
              <div className="flex gap-4 text-xs">
                <button type="button" disabled={i === 0} onClick={() => move(i, i - 1)} className="text-neutral-300 disabled:opacity-30">↑ Move up</button>
                <button type="button" disabled={i === data.categories.length - 1} onClick={() => move(i, i + 1)} className="text-neutral-300 disabled:opacity-30">↓ Move down</button>
                <button type="button" onClick={() => setCategories((list) => list.filter((_, x) => x !== i))} className="text-rose-400">Remove</button>
              </div>
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={() => setCategories((list) => [...list, { title: "", targetUrl: "/products", mediaUrl: "" }])}
          className="text-xs text-amber-300 hover:underline"
        >
          + Add a category tile
        </button>
      </section>

      <button
        type="button"
        onClick={save}
        disabled={saving || uploading > 0}
        className="sticky bottom-4 w-full py-4 bg-amber-500 hover:bg-amber-400 text-neutral-950 rounded-xl font-bold text-sm shadow-xl disabled:opacity-60"
      >
        {uploading > 0 ? "Uploading…" : saving ? "Saving…" : "Save homepage sections"}
      </button>
    </div>
  );
}
