import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import ProductCard from "@/components/ProductCard";
import { blogDate, blogImageUrl, type Block, type BlogPost } from "@/lib/blog";
import { blogPath, decodeParam, getBlog, getBlogs, getProducts } from "@/lib/catalog";
import { clean, excerpt } from "@/lib/site";
import { blogSchema, breadcrumbSchema, faqSchema } from "@/lib/structuredData";

type Props = { params: Promise<{ slug: string }> };

const findPost = async (params: Props["params"]) => getBlog(decodeParam((await params).slug));
const plain = (html: string) => clean(html.replace(/<[^>]*>/g, " "));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await findPost(params);
  if (!post) notFound();
  const title = clean(post.seoTitle || post.title);
  const description = clean(post.seoDescription) || excerpt(post.excerpt || post.intro || post.title);
  const images = post.heroImage?.url ? [blogImageUrl(post.heroImage.url)] : undefined;
  return {
    title,
    description,
    alternates: { canonical: blogPath(post) },
    openGraph: { title, description, url: blogPath(post), images, type: "article", publishedTime: post.publishDate },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

// The server cleans all article HTML before saving it
const html = (value: string) => ({ __html: value });

function ContentBlock({ block }: { block: Block }) {
  if (block.type === "paragraph") return <p dangerouslySetInnerHTML={html(block.html)} />;
  if (block.type === "subheading") return <h3 className="font-headline-md text-xl text-on-surface pt-2">{block.text}</h3>;
  if (block.type === "list") {
    const List = block.ordered ? "ol" : "ul";
    return (
      <List className={`pl-5 space-y-1.5 ${block.ordered ? "list-decimal" : "list-disc"}`}>
        {block.items.map((item, i) => <li key={i} dangerouslySetInnerHTML={html(item)} />)}
      </List>
    );
  }
  return (
    <figure className={block.size === "medium" ? "mx-auto max-w-md" : ""}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={blogImageUrl(block.url)} alt={block.alt} width={block.width} height={block.height} loading="lazy" className="w-full h-auto rounded-lg" />
      {block.caption && <figcaption className="text-center text-xs text-on-surface-variant mt-2">{block.caption}</figcaption>}
    </figure>
  );
}

const sideTitle = "font-label-md text-xs uppercase tracking-widest text-on-surface font-bold mb-3";

function Sidebar({ post, posts }: { post: BlogPost; posts: BlogPost[] }) {
  const counts = new Map<string, number>();
  posts.forEach((p) => p.category && counts.set(p.category, (counts.get(p.category) ?? 0) + 1));
  return (
    <aside className="space-y-8 lg:col-span-4">
      <div className="rounded-xl bg-surface-container-low border border-outline-variant/30 p-5">
        <h2 className="font-headline-md text-lg text-on-surface mb-1">Looking for a saree?</h2>
        <p className="text-sm text-on-surface-variant mb-4">Talk to us and we&apos;ll help you choose.</p>
        <Link href="/contact" className="press inline-block rounded-md bg-[#8B1A1A] px-5 py-3 text-xs font-semibold uppercase tracking-widest text-white">Contact us</Link>
      </div>
      {counts.size > 0 && (
        <div>
          <h2 className={sideTitle}>Categories</h2>
          <ul className="space-y-2 text-sm">
            {[...counts].map(([name, n]) => (
              <li key={name}>
                <Link href={`/blog?category=${encodeURIComponent(name)}`} className="flex justify-between hover:text-primary"><span>{name}</span><span className="text-on-surface-variant">{n}</span></Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      {posts.some((p) => p.id !== post.id) && (
        <div>
          <h2 className={sideTitle}>Latest posts</h2>
          <ul className="space-y-3 text-sm">
            {posts.filter((p) => p.id !== post.id).slice(0, 5).map((p) => (
              <li key={p.id}><Link href={blogPath(p)} className="hover:text-primary">{p.title}</Link></li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  );
}

export default async function BlogPostPage({ params }: Props) {
  const post = await findPost(params);
  if (!post) notFound();
  const [all, products] = await Promise.all([getBlogs(), getProducts()]);
  const posts = [...all].sort((a, b) => (b.publishDate || b.createdAt).localeCompare(a.publishDate || a.createdAt));
  const at = posts.findIndex((p) => p.id === post.id);
  const newer = at > 0 ? posts[at - 1] : null;
  const older = at >= 0 ? posts[at + 1] : null;

  // The products chosen for this post, or the latest ones in stock
  const chosen = (post.productIds ?? []).flatMap((id) => products.filter((p) => (p._id || p.id) === id));
  const shown = chosen.length
    ? chosen
    : products.filter((p) => p.stock !== 0).sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? "")).slice(0, 4);

  return (
    <div className="max-w-container-max w-full mx-auto px-margin-mobile md:px-margin-desktop py-10 md:py-16">
      <div className="grid gap-10 lg:grid-cols-12">
        <article className="lg:col-span-8 min-w-0">
          <Link href="/blog" className="text-xs uppercase tracking-widest text-on-surface-variant hover:text-primary">← The Weaver&apos;s Journal</Link>
          {post.category && <p className="mt-6 text-xs font-semibold uppercase tracking-[0.25em] text-primary">{post.category}</p>}
          <h1 className="font-headline-lg text-3xl md:text-4xl text-on-surface mt-2 mb-3 leading-tight">{post.title}</h1>
          <p className="text-xs text-on-surface-variant">
            {post.author} · <time dateTime={post.publishDate || post.createdAt}>{blogDate(post)}</time> · {post.readMinutes} min read
          </p>
          {post.heroImage?.url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={blogImageUrl(post.heroImage.url)} alt={post.heroImage.alt || post.title} className="w-full h-auto rounded-lg mt-8" />
          )}

          <div className="mt-8 space-y-5 text-base leading-relaxed text-on-surface-variant [&_a]:text-primary [&_a]:underline">
            {post.intro && <p className="text-lg whitespace-pre-line">{post.intro}</p>}
            {post.sections?.map((section, i) => (
              <section key={i} className="space-y-5">
                {section.heading && <h2 className="font-headline-md text-2xl text-on-surface pt-4">{section.heading}</h2>}
                {section.blocks.map((block, j) => <ContentBlock key={j} block={block} />)}
              </section>
            ))}
            {!!post.faqs?.length && (
              <section className="space-y-3 pt-4">
                <h2 className="font-headline-md text-2xl text-on-surface">Frequently asked questions</h2>
                {post.faqs.map((f, i) => (
                  <details key={i} className="rounded-lg border border-outline-variant/40 p-4">
                    <summary className="cursor-pointer font-semibold text-on-surface">{f.question}</summary>
                    <div className="mt-2" dangerouslySetInnerHTML={html(f.answer)} />
                  </details>
                ))}
              </section>
            )}
          </div>

          {(older || newer) && (
            <nav aria-label="More stories" className="mt-10 grid gap-3 border-t border-outline-variant/30 pt-6 text-sm sm:grid-cols-2">
              {older ? <Link href={blogPath(older)} className="hover:text-primary">← {older.title}</Link> : <span />}
              {newer && <Link href={blogPath(newer)} className="hover:text-primary sm:text-right">{newer.title} →</Link>}
            </nav>
          )}
        </article>
        <Sidebar post={post} posts={posts} />
      </div>

      {shown.length > 0 && (
        <section aria-label="Shop our products" className="mt-16 border-t border-outline-variant/30 pt-10">
          <div className="flex items-end justify-between gap-4 mb-6">
            <h2 className="font-headline-md text-2xl text-on-surface">Shop our collection</h2>
            <Link href="/products" className="text-xs font-semibold uppercase tracking-widest text-primary">View all</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6">
            {shown.map((p) => <ProductCard key={p._id || p.id} product={p} />)}
          </div>
        </section>
      )}

      <JsonLd data={blogSchema(post)} />
      {!!post.faqs?.length && <JsonLd data={faqSchema(post.faqs.map((f) => ({ question: f.question, answer: plain(f.answer) })))} />}
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Journal", path: "/blog" }, { name: clean(post.title), path: blogPath(post) }])} />
    </div>
  );
}
