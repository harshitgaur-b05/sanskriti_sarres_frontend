import Link from "next/link";
import { blogDate, blogImageUrl, type BlogPost } from "@/lib/blog";

export default function BlogCard({ post }: { post: BlogPost }) {
  return (
    <article className="group relative flex flex-col border border-outline-variant/30 rounded-lg overflow-hidden p-4 bg-surface-container-lowest transition-shadow hover:shadow-lg">
      <div className="aspect-[4/3] overflow-hidden rounded-md mb-4 bg-surface-container flex items-center justify-center">
        {post.heroImage?.url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={blogImageUrl(post.heroImage.url)} alt={post.heroImage.alt || post.title} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src="/logo_sanskriti.webp" alt="" className="w-20 opacity-40" />
        )}
      </div>
      <p className="text-[11px] uppercase tracking-widest text-on-surface-variant mb-2">
        {post.category && <span className="text-primary font-semibold">{post.category} · </span>}
        {post.readMinutes} min read
      </p>
      <h3 className="font-headline-md text-xl text-on-surface leading-tight mb-2 group-hover:text-primary">
        <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0">{post.title}</Link>
      </h3>
      <p className="text-sm text-on-surface-variant line-clamp-3 leading-relaxed mb-4">{post.excerpt || post.intro}</p>
      <p className="mt-auto text-xs text-on-surface-variant">{post.author} · {blogDate(post)}</p>
      <span className="mt-3 text-xs font-semibold uppercase tracking-widest text-primary" aria-hidden="true">Read more →</span>
    </article>
  );
}
