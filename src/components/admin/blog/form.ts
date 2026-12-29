import type { BlogPost, Block } from "@/lib/blog";

export type EditBlock = { key: string; type: Block["type"]; html?: string; text?: string; ordered?: boolean; items?: string; rows?: string[][]; url?: string; alt?: string; caption?: string; size?: "full" | "medium"; width?: number; height?: number };
export type EditSection = { key: string; heading: string; blocks: EditBlock[] };
export type EditFaq = { key: string; question: string; answer: string };

export interface BlogForm {
  title: string;
  slug: string;
  category: string;
  author: string;
  tags: string;
  intro: string;
  excerpt: string;
  heroUrl: string;
  heroAlt: string;
  heroPublicId: string;
  sections: EditSection[];
  faqs: EditFaq[];
  seoTitle: string;
  seoDescription: string;
  productIds: string[];
  isActive: boolean;
  priority: number;
}

export const uid = () => Math.random().toString(36).slice(2, 10);

export const newBlock = (type: Block["type"]): EditBlock => ({
  key: uid(),
  type,
  ...(type === "paragraph" && { html: "" }),
  ...(type === "subheading" && { text: "" }),
  ...(type === "list" && { ordered: false, items: "" }),
  ...(type === "table" && { rows: [["", ""], ["", ""]] }),
  ...(type === "image" && { url: "", alt: "", caption: "", size: "full" as const }),
});

export const emptyForm = (): BlogForm => ({
  title: "", slug: "", category: "", author: "Sanskriti Sarees Mill", tags: "", intro: "", excerpt: "",
  heroUrl: "", heroAlt: "", heroPublicId: "",
  sections: [{ key: uid(), heading: "", blocks: [newBlock("paragraph")] }],
  faqs: [], seoTitle: "", seoDescription: "", productIds: [], isActive: false, priority: 0,
});

const lines = (html = "") => html.replace(/<br\s*\/?>/g, "\n");

export const toForm = (p: BlogPost): BlogForm => ({
  title: p.title,
  slug: p.slug,
  category: p.category ?? "",
  author: p.author ?? "",
  tags: (p.tags ?? []).join(", "),
  intro: p.intro ?? "",
  excerpt: p.excerpt ?? "",
  heroUrl: p.heroImage?.url ?? "",
  heroAlt: p.heroImage?.alt ?? "",
  heroPublicId: p.heroImage?.publicId ?? "",
  sections: (p.sections ?? []).map((s) => ({
    key: uid(),
    heading: s.heading,
    blocks: s.blocks.map((b) => ({
      ...b,
      key: uid(),
      ...(b.type === "paragraph" && { html: lines(b.html) }),
      ...(b.type === "list" && { items: b.items.join("\n") }),
    }) as EditBlock),
  })),
  faqs: (p.faqs ?? []).map((f) => ({ key: uid(), question: f.question, answer: lines(f.answer) })),
  seoTitle: p.seoTitle ?? "",
  seoDescription: p.seoDescription ?? "",
  productIds: p.productIds ?? [],
  isActive: p.isActive !== false,
  priority: p.priority ?? 0,
});

export const toPayload = ({ heroUrl, heroAlt, heroPublicId, tags, sections, ...form }: BlogForm) => ({
  ...form,
  tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
  heroImage: { url: heroUrl.trim(), alt: heroAlt, publicId: heroPublicId },
  sections: sections.map((s) => ({
    heading: s.heading,
    blocks: s.blocks
      // An image block left completely blank is not an error
      .filter((b) => b.type !== "image" || b.url?.trim())
      .map((b) => (b.type === "list" ? { ...b, items: (b.items ?? "").split("\n").filter((i) => i.trim()) } : b)),
  })),
});
