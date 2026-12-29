import type { Metadata } from "next";
import Link from "next/link";
import BlogCard from "@/components/BlogCard";
import { getBlogs } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "The Weaver's Journal",
  description: "Stories about saree weaves, craftsmanship and draping from Sanskriti Sarees Mill in Shahdara, Delhi.",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage({ searchParams }: { searchParams: Promise<{ category?: string | string[] }> }) {
  const { category } = await searchParams;
  const all = await getBlogs();
  const posts = typeof category === "string" ? all.filter((p) => p.category === category) : all;
  const categories = [...new Set(all.map((p) => p.category).filter(Boolean))] as string[];
  const chip = "rounded-full border px-4 py-1.5 text-xs font-semibold";

  return (
    <div className="max-w-container-max w-full mx-auto px-margin-mobile md:px-margin-desktop py-12 md:py-20">
      <header className="text-center max-w-2xl mx-auto mb-10">
        <span className="font-label-md text-xs uppercase tracking-[0.25em] text-on-surface-variant block mb-3">Editorial &amp; Stories</span>
        <h1 className="font-headline-lg text-3xl md:text-4xl text-on-surface mb-4">The Weaver&apos;s Journal</h1>
        <p className="text-sm text-on-surface-variant leading-relaxed">Chronicles of heritage, craftsmanship, and the art of draping.</p>
      </header>

      {categories.length > 0 && (
        <nav aria-label="Blog categories" className="flex flex-wrap justify-center gap-2 mb-10">
          {categories.map((c) => (
            <Link key={c} href={`/blog?category=${encodeURIComponent(c)}`} className={`${chip} ${c === category ? "bg-primary text-on-primary border-primary" : "border-outline-variant text-on-surface"}`}>
              {c}
            </Link>
          ))}
          {category && <Link href="/blog" className={`${chip} border-transparent text-primary underline`}>Clear filter</Link>}
        </nav>
      )}

      {posts.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.map((post) => <BlogCard key={post.id} post={post} />)}
        </div>
      ) : (
        <p className="text-center text-on-surface-variant py-16">
          {category ? "No stories in this category yet." : "Our first story is coming soon."}
        </p>
      )}
    </div>
  );
}
