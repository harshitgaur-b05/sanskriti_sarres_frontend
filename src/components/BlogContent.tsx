import { blogImageUrl, type Block, type BlogPost } from "@/lib/blog";

// The server cleans all article HTML before it gets here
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
  if (block.type === "table") {
    const [head, ...body] = block.rows;
    return (
      <div className="overflow-x-auto rounded-lg border border-outline-variant/40">
        <table className="w-full text-sm text-left">
          <thead className="bg-surface-container-low text-on-surface">
            <tr>{head.map((cell, i) => <th key={i} className="p-3 font-semibold" dangerouslySetInnerHTML={html(cell)} />)}</tr>
          </thead>
          <tbody>
            {body.map((row, r) => (
              <tr key={r} className="border-t border-outline-variant/30">
                {row.map((cell, i) => <td key={i} className="p-3 align-top" dangerouslySetInnerHTML={html(cell)} />)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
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

/** The article under the title: heading image, intro, sections and FAQs. Used by the post page and the admin preview. */
export default function BlogContent({ post }: { post: BlogPost }) {
  return (
    <>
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
    </>
  );
}
