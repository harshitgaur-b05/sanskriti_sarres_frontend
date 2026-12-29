"use client";

import React, { useEffect, useRef, useState } from "react";
import { adminFetch } from "@/lib/adminApi";
import type { Block } from "@/lib/blog";
import type { Product } from "@/components/admin/AdminTabs/ProductsTab";
import ImageField, { button, input } from "./ImageField";
import Preview from "./Preview";
import { emptyForm, newBlock, toForm, toPayload, uid, type BlogForm, type EditBlock, type EditSection } from "./form";
import GoogleDocsModal from "./GoogleDocsModal";
import { clipboardHtml, isArticle, type Imported } from "./googleDocs";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
const TYPES: [Block["type"], string][] = [["paragraph", "Paragraph"], ["subheading", "Subheading"], ["list", "List"], ["table", "Table"], ["image", "Image"]];

function move<T>(list: T[], from: number, by: number) {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(from + by, 0, item);
  return next;
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="flex justify-between gap-2 text-xs font-semibold text-neutral-300">
        {label}
        {hint && <span className="font-normal text-neutral-500">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-3 rounded-xl border border-neutral-800 bg-neutral-900 p-4">
      <legend className="px-2 text-sm font-semibold text-amber-200">{title}</legend>
      {children}
    </fieldset>
  );
}

function Order({ i, count, onMove, onRemove }: { i: number; count: number; onMove: (by: number) => void; onRemove: () => void }) {
  return (
    <span className="flex gap-1">
      <button type="button" className={button} disabled={i === 0} onClick={() => onMove(-1)} aria-label="Move up">↑</button>
      <button type="button" className={button} disabled={i === count - 1} onClick={() => onMove(1)} aria-label="Move down">↓</button>
      <button type="button" className={`${button} text-rose-400`} onClick={onRemove}>Remove</button>
    </span>
  );
}

/** The "insert here" row shown before, between and after blocks. */
function Insert({ onPick }: { onPick: (type: Block["type"]) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-neutral-500">
      <span>Insert:</span>
      {TYPES.map(([type, label]) => (
        <button key={type} type="button" onClick={() => onPick(type)} className="rounded-full border border-dashed border-neutral-700 px-2.5 py-1 hover:border-amber-400 hover:text-amber-300 cursor-pointer">
          + {label}
        </button>
      ))}
    </div>
  );
}

function BlockFields({ block, cloudName, products, onChange }: { block: EditBlock; cloudName: string; products: Product[]; onChange: (patch: Partial<EditBlock>) => void }) {
  const area = useRef<HTMLTextAreaElement>(null);
  const field = block.type === "list" ? "items" : "html";
  // Wraps the selected words in a tag; with nothing selected, `fallback` is put where the cursor is
  const wrap = (open: string, close: string, fallback = "") => {
    const value = block[field] ?? "";
    const { selectionStart: a, selectionEnd: b } = area.current!;
    onChange({ [field]: value.slice(0, a) + open + (value.slice(a, b) || fallback) + close + value.slice(b) });
  };

  const toolbar = (
    <div className="flex flex-wrap gap-1">
      <button type="button" className={`${button} font-bold`} onClick={() => wrap("<b>", "</b>")}>B</button>
      <button type="button" className={`${button} italic`} onClick={() => wrap("<i>", "</i>")}>I</button>
      <button type="button" className={button} onClick={() => { const url = prompt("Link address (https://…)"); if (url) wrap(`<a href="${url.replace(/"/g, "%22")}">`, "</a>"); }}>Link</button>
      <select value="" aria-label="Link to a product" className={`${button} max-w-56`} onChange={(e) => {
        const product = products.find((p) => (p._id || p.id) === e.target.value);
        if (product) wrap(`<a href="/products/${encodeURIComponent(product.slug || e.target.value)}">`, "</a>", product.name);
      }}>
        <option value="">Link to a product…</option>
        {products.map((p) => <option key={p._id || p.id} value={p._id || p.id}>{p.name}</option>)}
      </select>
    </div>
  );

  if (block.type === "paragraph") {
    return (
      <div className="space-y-1.5">
        {toolbar}
        <textarea ref={area} rows={4} value={block.html} onChange={(e) => onChange({ html: e.target.value })} placeholder="Write a paragraph. Select words to make them bold or a link." aria-label="Paragraph" className={input} />
      </div>
    );
  }
  if (block.type === "subheading") {
    return <input value={block.text} onChange={(e) => onChange({ text: e.target.value })} placeholder="Subheading" aria-label="Subheading" className={input} />;
  }
  if (block.type === "list") {
    return (
      <div className="space-y-1.5">
        <label className="flex items-center gap-2 text-xs text-neutral-300">
          <input type="checkbox" checked={block.ordered} onChange={(e) => onChange({ ordered: e.target.checked })} className="accent-amber-500" /> Numbered list
        </label>
        {toolbar}
        <textarea ref={area} rows={4} value={block.items} onChange={(e) => onChange({ items: e.target.value })} placeholder="One item per line" aria-label="List items" className={input} />
      </div>
    );
  }
  if (block.type === "table") {
    const rows = block.rows ?? [];
    const columns = rows[0]?.length ?? 0;
    return (
      <div className="space-y-2">
        <div className="overflow-x-auto space-y-1">
          {rows.map((row, r) => (
            <div key={r} className="flex gap-1">
              {row.map((cell, c) => (
                <input key={c} value={cell} aria-label={`Row ${r + 1}, column ${c + 1}`} className={`${input} min-w-32 ${r === 0 ? "font-semibold" : ""}`}
                  onChange={(e) => onChange({ rows: rows.map((x, i) => (i === r ? x.map((v, j) => (j === c ? e.target.value : v)) : x)) })} />
              ))}
              <button type="button" className={button} aria-label={`Remove row ${r + 1}`} disabled={rows.length === 1} onClick={() => onChange({ rows: rows.filter((_, i) => i !== r) })}>✕</button>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={button} onClick={() => onChange({ rows: [...rows, Array(columns).fill("")] })}>+ Row</button>
          <button type="button" className={button} disabled={columns >= 12} onClick={() => onChange({ rows: rows.map((x) => [...x, ""]) })}>+ Column</button>
          <button type="button" className={button} disabled={columns <= 1} onClick={() => onChange({ rows: rows.map((x) => x.slice(0, -1)) })}>Remove last column</button>
          <span className="text-xs text-neutral-500">The first row is the heading.</span>
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-2">
      <ImageField url={block.url ?? ""} cloudName={cloudName} onChange={({ url, width, height }) => onChange({ url, width, height })} />
      <Field label="Alt text (required, describes the picture)">
        <input value={block.alt} onChange={(e) => onChange({ alt: e.target.value })} className={input} />
      </Field>
      <Field label="Caption (optional)">
        <input value={block.caption} onChange={(e) => onChange({ caption: e.target.value })} className={input} />
      </Field>
      <Field label="Size">
        <select value={block.size} onChange={(e) => onChange({ size: e.target.value as "full" | "medium" })} className={input}>
          <option value="full">Full width</option>
          <option value="medium">Medium</option>
        </select>
      </Field>
    </div>
  );
}

export default function BlogEditor({ id, products, categories, onClose, onSaved, showToast }: {
  id: string | null;
  products: Product[];
  categories: string[];
  onClose: () => void;
  onSaved: () => void;
  showToast: (msg: string, type?: "success" | "error") => void;
}) {
  const [form, setForm] = useState<BlogForm>(emptyForm);
  const [saved, setSaved] = useState(() => JSON.stringify(form));
  const [loaded, setLoaded] = useState(!id);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [cloudName, setCloudName] = useState("");
  const [preview, setPreview] = useState(false);
  // null: closed; otherwise what was pasted to open it ("" if opened from the button)
  const [docs, setDocs] = useState<string | null>(null);
  const dirty = loaded && JSON.stringify(form) !== saved;

  useEffect(() => {
    adminFetch(`${BACKEND_URL}/api/admin/images`).then((r) => r.json()).then((d) => setCloudName(d.cloudName ?? "")).catch(() => {});
    if (!id) return;
    adminFetch(`${BACKEND_URL}/api/admin/blogs/${id}`)
      .then(async (res) => {
        if (!res.ok) throw new Error();
        const next = toForm(await res.json());
        setForm(next);
        setSaved(JSON.stringify(next));
        setLoaded(true);
      })
      .catch(() => setError("Could not load this post. Close and try again."));
  }, [id]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const set = <K extends keyof BlogForm>(key: K, value: BlogForm[K]) => setForm((f) => ({ ...f, [key]: value }));
  const editSection = (key: string, change: (s: EditSection) => EditSection) =>
    setForm((f) => ({ ...f, sections: f.sections.map((s) => (s.key === key ? change(s) : s)) }));
  const editBlock = (section: string, key: string, patch: Partial<EditBlock>) =>
    editSection(section, (s) => ({ ...s, blocks: s.blocks.map((b) => (b.key === key ? { ...b, ...patch } : b)) }));
  const insert = (section: string, at: number, type: Block["type"]) =>
    editSection(section, (s) => ({ ...s, blocks: [...s.blocks.slice(0, at), newBlock(type), ...s.blocks.slice(at)] }));

  const close = () => {
    if (!dirty || confirm("You have unsaved changes. Close without saving?")) onClose();
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await adminFetch(`${BACKEND_URL}/api/admin/blogs${id ? `/${id}` : ""}`, {
        method: id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toPayload(form)),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      showToast(form.isActive ? "Post published" : "Draft saved");
      onSaved();
    } catch (err) {
      setError((err as Error).message || "Could not save the post.");
      showToast("Post not saved", "error");
    } finally {
      setSaving(false);
    }
  };

  const addImport = (data: Imported) =>
    setForm((f) => {
      const fields = Object.fromEntries(Object.entries(data.fields).filter(([k]) => !f[k as keyof BlogForm]));
      const blank = f.sections.every((s) => !s.heading && s.blocks.every((b) => b.type === "paragraph" && !b.html));
      return { ...f, ...fields, sections: [...(blank && data.sections.length ? [] : f.sections), ...data.sections], faqs: [...f.faqs, ...data.faqs] };
    });

  // A copied article or table opens the paste popup wherever it is pasted; a few words paste as usual
  const onPaste = (e: React.ClipboardEvent) => {
    if (!loaded) return;
    const source = clipboardHtml(e.clipboardData);
    if (!isArticle(source)) return;
    e.preventDefault();
    setDocs(source);
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/60 flex justify-end" role="dialog" aria-label={id ? "Edit post" : "New post"}>
      <form onSubmit={save} onPaste={onPaste} className="w-full max-w-3xl h-full flex flex-col bg-neutral-950 border-l border-neutral-800">
        <div className="flex flex-wrap items-center justify-between gap-2 p-4 border-b border-neutral-800">
          <h3 className="font-serif text-xl text-amber-100">{id ? "Edit post" : "New post"}</h3>
          <div className="flex gap-2">
            <button type="button" onClick={() => setDocs("")} disabled={!loaded} className={button}>Paste from Google Docs</button>
            <button type="button" onClick={() => setPreview(true)} disabled={!loaded} className={button}>Preview</button>
            <button type="button" onClick={close} className={button}>Close</button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          {!loaded ? (
            <p className="text-sm text-neutral-400">{error || "Loading the post…"}</p>
          ) : (
            <>
              <Group title="1. Basics">
                <Field label="Title *"><input required value={form.title} onChange={(e) => set("title", e.target.value)} className={input} /></Field>
                <Field label="Slug (web address)" hint="Leave empty to make it from the title"><input value={form.slug} onChange={(e) => set("slug", e.target.value)} className={input} /></Field>
                <div className="grid sm:grid-cols-2 gap-3">
                  <Field label="Category *">
                    <input required list="blog-categories" value={form.category} onChange={(e) => set("category", e.target.value)} placeholder="e.g. Saree Care" className={input} />
                  </Field>
                  <Field label="Author"><input value={form.author} onChange={(e) => set("author", e.target.value)} className={input} /></Field>
                </div>
                <datalist id="blog-categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
                <Field label="Tags" hint="Separate with commas"><input value={form.tags} onChange={(e) => set("tags", e.target.value)} className={input} /></Field>
                <Field label="Intro"><textarea rows={3} value={form.intro} onChange={(e) => set("intro", e.target.value)} className={input} /></Field>
                <Field label="Card summary" hint="Up to 30 words"><textarea rows={2} value={form.excerpt} onChange={(e) => set("excerpt", e.target.value)} className={input} /></Field>
              </Group>

              <Group title="2. Heading image">
                <ImageField url={form.heroUrl} cloudName={cloudName} onChange={({ url, publicId }) => setForm((f) => ({ ...f, heroUrl: url, heroPublicId: publicId ?? (url === f.heroUrl ? f.heroPublicId : "") }))} />
                <Field label="Alt text"><input value={form.heroAlt} onChange={(e) => set("heroAlt", e.target.value)} className={input} /></Field>
              </Group>

              <Group title="3. Content">
                {form.sections.map((section, s) => (
                  <div key={section.key} className="space-y-3 rounded-lg border border-neutral-700 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Section {s + 1}</span>
                      <Order i={s} count={form.sections.length} onMove={(by) => set("sections", move(form.sections, s, by))}
                        onRemove={() => confirm("Remove this section and everything in it?") && set("sections", form.sections.filter((x) => x.key !== section.key))} />
                    </div>
                    <input value={section.heading} onChange={(e) => editSection(section.key, (x) => ({ ...x, heading: e.target.value }))} placeholder="Section heading" aria-label="Section heading" className={input} />
                    <Insert onPick={(type) => insert(section.key, 0, type)} />
                    {section.blocks.map((block, b) => (
                      <React.Fragment key={block.key}>
                        <div className="space-y-2 rounded-lg bg-neutral-950 border border-neutral-800 p-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-amber-300">{TYPES.find(([t]) => t === block.type)![1]}</span>
                            <Order i={b} count={section.blocks.length} onMove={(by) => editSection(section.key, (x) => ({ ...x, blocks: move(x.blocks, b, by) }))}
                              onRemove={() => editSection(section.key, (x) => ({ ...x, blocks: x.blocks.filter((y) => y.key !== block.key) }))} />
                          </div>
                          <BlockFields block={block} cloudName={cloudName} products={products} onChange={(patch) => editBlock(section.key, block.key, patch)} />
                        </div>
                        <Insert onPick={(type) => insert(section.key, b + 1, type)} />
                      </React.Fragment>
                    ))}
                  </div>
                ))}
                <button type="button" className={button} onClick={() => set("sections", [...form.sections, { key: uid(), heading: "", blocks: [] }])}>+ Add section</button>
              </Group>

              <Group title="4. FAQs">
                {form.faqs.map((faq, i) => (
                  <div key={faq.key} className="space-y-2 rounded-lg border border-neutral-800 p-3">
                    <input value={faq.question} onChange={(e) => set("faqs", form.faqs.map((f) => (f.key === faq.key ? { ...f, question: e.target.value } : f)))} placeholder="Question" aria-label={`Question ${i + 1}`} className={input} />
                    <textarea rows={2} value={faq.answer} onChange={(e) => set("faqs", form.faqs.map((f) => (f.key === faq.key ? { ...f, answer: e.target.value } : f)))} placeholder="Answer" aria-label={`Answer ${i + 1}`} className={input} />
                    <button type="button" className={`${button} text-rose-400`} onClick={() => set("faqs", form.faqs.filter((f) => f.key !== faq.key))}>Remove</button>
                  </div>
                ))}
                <button type="button" className={button} onClick={() => set("faqs", [...form.faqs, { key: uid(), question: "", answer: "" }])}>+ Add question</button>
              </Group>

              <Group title="5. Products at the end of the post">
                <p className="text-xs text-neutral-400">Pick up to 8. If you pick none, your latest products are shown.</p>
                <div className="max-h-56 overflow-y-auto grid sm:grid-cols-2 gap-2">
                  {products.map((p) => {
                    const pid = (p._id || p.id)!;
                    const on = form.productIds.includes(pid);
                    return (
                      <label key={pid} className="flex items-center gap-2 rounded-lg border border-neutral-800 p-2 text-xs text-neutral-200">
                        <input type="checkbox" checked={on} disabled={!on && form.productIds.length >= 8} className="accent-amber-500"
                          onChange={() => set("productIds", on ? form.productIds.filter((x) => x !== pid) : [...form.productIds, pid])} />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {p.image && <img src={p.image} alt="" className="w-8 h-10 object-cover rounded" />}
                        <span className="line-clamp-2">{p.name}</span>
                      </label>
                    );
                  })}
                </div>
              </Group>

              <Group title="6. Search engines and publishing">
                <Field label="Meta title" hint={`${form.seoTitle.length}/60 characters`}>
                  <input value={form.seoTitle} maxLength={120} onChange={(e) => set("seoTitle", e.target.value)} placeholder={form.title || "Uses the post title if empty"} className={input} />
                </Field>
                <Field label="Meta description" hint={`${form.seoDescription.length}/160 characters`}>
                  <textarea rows={3} value={form.seoDescription} maxLength={320} onChange={(e) => set("seoDescription", e.target.value)} placeholder="Uses the card summary if empty" className={input} />
                </Field>
                <Field label="Priority" hint="Higher numbers are listed first"><input type="number" value={form.priority} onChange={(e) => set("priority", Number(e.target.value))} className={input} /></Field>
                <label className="flex items-center gap-2 text-sm text-neutral-200">
                  <input type="checkbox" checked={form.isActive} onChange={(e) => set("isActive", e.target.checked)} className="w-4 h-4 accent-amber-500" />
                  Published (visible on the website)
                </label>
              </Group>
            </>
          )}
        </div>

        <div className="p-4 border-t border-neutral-800 space-y-2">
          {error && loaded && <p role="alert" className="text-sm text-rose-400">{error}</p>}
          <button type="submit" disabled={!loaded || saving} className="w-full py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-sm font-semibold disabled:opacity-50 cursor-pointer">
            {saving ? "Saving…" : form.isActive ? "Save and publish" : "Save draft"}
          </button>
        </div>
      </form>
      {/* Outside the form, so its buttons never submit the post */}
      {docs !== null && <GoogleDocsModal initial={docs} cloudName={cloudName} have={form} onAdd={addImport} onClose={() => setDocs(null)} />}
      {preview && <Preview form={form} products={products} onClose={() => setPreview(false)} />}
    </div>
  );
}
