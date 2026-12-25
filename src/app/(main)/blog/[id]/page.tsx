import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import { blogPath, getBlogs } from "@/lib/catalog";
import { optimizeImage } from "@/lib/image";
import { clean, excerpt } from "@/lib/site";
import { blogSchema, breadcrumbSchema } from "@/lib/structuredData";

type Props = { params: Promise<{ id: string }> };

const findPost = async (id: string) => (await getBlogs()).find((b) => (b._id || b.id) === id);

export async function generateStaticParams() {
  return (await getBlogs()).map((b) => ({ id: b._id || b.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await findPost((await params).id);
  if (!post) notFound();
  const title = clean(post.title);
  const description = excerpt(post.content);
  const images = post.image ? [post.image] : undefined;
  return {
    title,
    description,
    alternates: { canonical: blogPath(post) },
    openGraph: { title, description, url: blogPath(post), images, type: "article", publishedTime: post.createdAt },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const post = await findPost((await params).id);
  if (!post) notFound();
  return (
    <article className="max-w-3xl w-full mx-auto px-margin-mobile md:px-margin-desktop py-12 md:py-20">
      <Link href="/blog" className="text-xs uppercase tracking-widest text-on-surface-variant hover:text-primary">
        &larr; The Weaver&apos;s Journal
      </Link>
      <h1 className="font-headline-lg text-3xl md:text-4xl text-on-surface mt-6 mb-3 leading-tight">{post.title}</h1>
      <time dateTime={post.createdAt} className="text-xs text-on-surface-variant">
        {new Date(post.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" })}
      </time>
      {post.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={optimizeImage(post.image, 1200)} alt={post.title} className="w-full rounded-lg my-8" />
      )}
      <div className="font-body-md text-base text-on-surface-variant leading-relaxed whitespace-pre-line mt-8">{post.content}</div>
      <JsonLd data={blogSchema(post)} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Journal", path: "/blog" },
          { name: clean(post.title), path: blogPath(post) },
        ])}
      />
    </article>
  );
}
