"use client";

import React, { useCallback, useEffect, useState } from "react";
import { adminFetch } from "@/lib/adminApi";
import type { BlogPost } from "@/lib/blog";
import type { Product } from "@/components/admin/AdminTabs/ProductsTab";
import BlogEditor from "@/components/admin/blog/BlogEditor";
import { button, input } from "@/components/admin/blog/ImageField";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

export default function BlogTab({ products, showToast }: { products: Product[]; showToast: (msg: string, type?: "success" | "error") => void }) {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  // undefined: editor closed; null: new post
  const [editing, setEditing] = useState<string | null | undefined>(undefined);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await adminFetch(`${BACKEND_URL}/api/admin/blogs`);
      if (!res.ok) throw new Error();
      setPosts(await res.json());
      setState("ready");
    } catch {
      setState("error");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  // Reload the list and tell the website to drop its cached copy
  const changed = () => {
    load();
    adminFetch("/api/revalidate", { method: "POST" }).catch(() => showToast("Saved. The website will update within 5 minutes.", "error"));
  };

  const act = async (post: BlogPost, init: RequestInit, done: string) => {
    try {
      const res = await adminFetch(`${BACKEND_URL}/api/admin/blogs/${post.id}`, init);
      if (!res.ok) throw new Error((await res.json()).message);
      showToast(done);
      changed();
    } catch (err) {
      showToast((err as Error).message || "That did not work. Please try again.", "error");
    }
  };

  const categories = [...new Set(posts.map((p) => p.category).filter(Boolean))] as string[];
  const published = posts.filter((p) => p.isActive !== false).length;
  const q = search.trim().toLowerCase();
  const shown = posts.filter(
    (p) =>
      (!q || p.title.toLowerCase().includes(q) || p.slug.includes(q)) &&
      (!category || p.category === category) &&
      (!status || (status === "published") === (p.isActive !== false))
  );

  return (
    <div className="max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
        <div>
          <h2 className="text-2xl font-serif font-bold text-amber-100">Blog</h2>
          <p className="text-sm text-neutral-400">{posts.length} posts · {published} published · {posts.length - published} drafts</p>
        </div>
        <button type="button" onClick={() => setEditing(null)} className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-sm font-semibold cursor-pointer">+ New post</button>
      </div>

      <div className="grid sm:grid-cols-3 gap-2 mb-4">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search title or slug" aria-label="Search posts" className={input} />
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category" className={input}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status" className={input}>
          <option value="">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {state === "loading" ? (
        <p className="text-sm text-neutral-400">Loading posts…</p>
      ) : state === "error" ? (
        <p className="text-sm text-rose-400">Could not load posts. <button type="button" onClick={load} className={button}>Try again</button></p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-neutral-800">
          <table className="w-full text-sm text-left">
            <thead className="bg-neutral-900 text-xs uppercase text-neutral-400">
              <tr>{["Title", "Slug", "Category", "Author", "Published", "Actions"].map((h) => <th key={h} className="p-3">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-neutral-800 text-neutral-200">
              {shown.map((p) => (
                <tr key={p.id}>
                  <td className="p-3 font-semibold text-amber-200">{p.title}</td>
                  <td className="p-3 text-xs text-neutral-400 max-w-40 truncate">{p.slug}</td>
                  <td className="p-3">{p.category}</td>
                  <td className="p-3 text-xs">{p.author}</td>
                  <td className="p-3">
                    <input type="checkbox" checked={p.isActive !== false} aria-label={`Published: ${p.title}`} className="w-4 h-4 accent-amber-500"
                      onChange={() => act(p, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isActive: p.isActive === false }) }, p.isActive === false ? "Published" : "Moved to drafts")} />
                  </td>
                  <td className="p-3">
                    <span className="flex gap-1">
                      {p.isActive !== false && <a href={`/blog/${p.slug}`} target="_blank" rel="noopener noreferrer" className={button}>View</a>}
                      <button type="button" onClick={() => setEditing(p.id)} className={button}>Edit</button>
                      <button type="button" onClick={() => confirm(`Delete "${p.title}"? This cannot be undone.`) && act(p, { method: "DELETE" }, "Post deleted")} className={`${button} text-rose-400`}>Delete</button>
                    </span>
                  </td>
                </tr>
              ))}
              {!shown.length && <tr><td colSpan={6} className="p-6 text-center text-neutral-500">{posts.length ? "No posts match." : "No posts yet."}</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {editing !== undefined && (
        <BlogEditor id={editing} products={products} categories={categories} showToast={showToast}
          onClose={() => setEditing(undefined)} onSaved={() => { setEditing(undefined); changed(); }} />
      )}
    </div>
  );
}
