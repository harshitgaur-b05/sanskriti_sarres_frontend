import type { Metadata } from "next";
import Link from "next/link";
import BlogCard from "@/components/BlogCard";
import HomePage from "@/components/HomePage";
import { getBlogs, getHomeSections, getProducts } from "@/lib/catalog";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Page() {
  const [products, home, blogs] = await Promise.all([getProducts(), getHomeSections(), getBlogs()]);
  const latest = [...blogs].sort((a, b) => (b.publishDate || b.createdAt).localeCompare(a.publishDate || a.createdAt)).slice(0, 3);
  return (
    <>
      <HomePage initialProducts={products} initialHome={home} />
      {latest.length > 0 && (
        <section aria-label="From the journal" className="max-w-container-max w-full mx-auto px-margin-mobile md:px-margin-desktop py-12 md:py-16">
          <div className="flex items-end justify-between gap-4 mb-6">
            <h2 className="font-headline-md text-2xl text-on-surface">From the journal</h2>
            <Link href="/blog" className="text-xs font-semibold uppercase tracking-widest text-primary">All stories</Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {latest.map((post) => <BlogCard key={post.id} post={post} />)}
          </div>
        </section>
      )}
    </>
  );
}
