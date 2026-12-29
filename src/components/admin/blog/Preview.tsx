"use client";

import React, { useEffect, useState } from "react";
import BlogContent from "@/components/BlogContent";
import { adminFetch } from "@/lib/adminApi";
import { blogDate, type BlogPost } from "@/lib/blog";
import type { Product } from "@/components/admin/AdminTabs/ProductsTab";
import { toPayload, type BlogForm } from "./form";
import { button } from "./ImageField";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

/** The post as readers will see it, before it is saved. The server cleans it exactly as it would on save. */
export default function Preview({ form, products, onClose }: { form: BlogForm; products: Product[]; onClose: () => void }) {
  const [post, setPost] = useState<BlogPost | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const draft = toPayload(form);
    adminFetch(`${BACKEND_URL}/api/admin/blogs/preview`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...draft, title: draft.title || "Untitled post", category: draft.category || "Uncategorised" }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        setPost(data);
      })
      .catch((err) => setError((err as Error).message || "Could not build the preview."));
  }, [form]);

  const chosen = form.productIds.flatMap((id) => products.filter((p) => (p._id || p.id) === id));
  const description = form.seoDescription || form.excerpt || form.title;

  return (
    <div className="fixed inset-0 z-[80] bg-black/70 flex items-center justify-center p-3" role="dialog" aria-label="Preview">
      <div className="w-full max-w-4xl h-full flex flex-col rounded-xl overflow-hidden bg-background text-on-background">
        <div className="flex items-center justify-between gap-3 p-3 bg-neutral-900">
          <h4 className="text-sm font-semibold text-amber-100">Preview · not saved or published</h4>
          <button type="button" onClick={onClose} className={button}>Close preview</button>
        </div>
        <div className="overflow-y-auto p-5 md:p-10">
          {error ? (
            <p role="alert" className="text-sm text-rose-700">{error}</p>
          ) : !post ? (
            <p className="text-sm text-on-surface-variant">Building the preview…</p>
          ) : (
            <div className="max-w-2xl mx-auto">
              <div className="rounded-lg border border-outline-variant/50 bg-white p-3 mb-8">
                <p className="text-[11px] uppercase tracking-wider text-on-surface-variant mb-1">How search results may show it</p>
                <p className="text-lg text-[#1a0dab] line-clamp-1">{form.seoTitle || post.title}</p>
                <p className="text-sm text-on-surface-variant line-clamp-2">{description}</p>
              </div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">{post.category}</p>
              <h1 className="font-headline-lg text-3xl md:text-4xl text-on-surface mt-2 mb-3 leading-tight">{post.title}</h1>
              <p className="text-xs text-on-surface-variant">{post.author} · {blogDate({ ...post, createdAt: post.createdAt || new Date().toISOString() })} · {post.readMinutes} min read</p>
              <BlogContent post={post} />
              <div className="mt-10 border-t border-outline-variant/30 pt-6">
                <h2 className="font-headline-md text-2xl mb-4">Shop our collection</h2>
                {chosen.length ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {chosen.map((p) => (
                      <div key={p._id || p.id} className="text-xs">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={p.image} alt="" className="w-full aspect-[3/4] object-cover rounded-lg mb-1" />
                        <p className="font-semibold line-clamp-2">{p.name}</p>
                        <p>₹{Number(p.price).toLocaleString("en-IN")}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-on-surface-variant">Your latest products will appear here.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
