"use client";

import React, { useState } from "react";
import BlogContent from "@/components/BlogContent";
import type { BlogPost, Section } from "@/lib/blog";
import { clipboardHtml, parseGoogleDoc, type Imported } from "./googleDocs";
import { button, input } from "./ImageField";

const br = (text = "") => text.replace(/\n/g, "<br>");

// The parser has already escaped all text, so its output is safe to show
const asPost = ({ fields, sections, faqs }: Imported) =>
  ({
    intro: fields.intro,
    sections: sections.map((s) => ({
      heading: s.heading,
      blocks: s.blocks.map((b) => (b.type === "list" ? { ...b, items: (b.items ?? "").split("\n") } : b.type === "paragraph" ? { ...b, html: br(b.html) } : b)),
    })) as Section[],
    faqs: faqs.map((f) => ({ question: f.question, answer: br(f.answer) })),
  }) as BlogPost;

/** Press Ctrl+V with something copied from Google Docs or Sheets, check how it looks, then add it. */
export default function GoogleDocsModal({ initial, cloudName, have, onAdd, onClose }: {
  initial: string;
  cloudName: string;
  have: { title: string; intro: string };
  onAdd: (data: Imported) => void;
  onClose: () => void;
}) {
  const [source, setSource] = useState(initial);
  const data = source ? parseGoogleDoc(source, cloudName, have) : null;
  const empty = data && !data.sections.length && !data.faqs.length && !Object.keys(data.fields).length;

  return (
    <div
      className="fixed inset-0 z-[80] bg-black/70 flex items-center justify-center p-3"
      role="dialog"
      aria-label="Paste from Google Docs"
      onPaste={(e) => { e.preventDefault(); e.stopPropagation(); setSource(clipboardHtml(e.clipboardData)); }}
    >
      <div className="w-full max-w-3xl max-h-full flex flex-col rounded-xl bg-neutral-900 border border-neutral-700">
        <h4 className="p-4 font-semibold text-amber-100 border-b border-neutral-800">Paste from Google Docs or Sheets</h4>
        <div className="overflow-y-auto p-4 space-y-3">
          {!data || empty ? (
            <>
              <textarea autoFocus rows={8} value="" onChange={() => {}} aria-label="Paste here" placeholder="Copy your content in Google Docs or Sheets, then press Ctrl+V here" className={`${input} border-dashed border-amber-700 text-center resize-none`} />
              {empty && <p role="alert" className="text-xs text-rose-400">Nothing could be read from that. Copy the content again and press Ctrl+V.</p>}
            </>
          ) : (
            <>
              {Object.entries(data.fields).filter(([k]) => k !== "intro").map(([k, v]) => (
                <p key={k} className="text-sm text-neutral-300"><b className="text-neutral-100">{{ title: "Title", slug: "Slug", category: "Category", author: "Author", excerpt: "Card summary", seoTitle: "Meta title", seoDescription: "Meta description", intro: "Intro" }[k as keyof Imported["fields"]]}:</b> {v}</p>
              ))}
              <div className="rounded-lg bg-background text-on-background px-5 pb-5">
                <BlogContent post={asPost(data)} />
              </div>
              {data.skipped.length > 0 && <p className="text-xs text-rose-400">{data.skipped.length} picture(s) could not be copied. Add them afterwards with “+ Image”.</p>}
            </>
          )}
        </div>
        <div className="flex justify-end gap-2 p-4 border-t border-neutral-800">
          <button type="button" onClick={onClose} className={button}>Cancel</button>
          {data && !empty && (
            <>
              <button type="button" onClick={() => setSource("")} className={button}>Paste again</button>
              <button type="button" onClick={() => { onAdd(data); onClose(); }} className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold cursor-pointer">Add to post</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
