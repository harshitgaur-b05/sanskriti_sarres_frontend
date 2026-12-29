import { newBlock, uid, type EditBlock, type EditFaq, type EditSection } from "./form";

export interface Imported {
  fields: Partial<Record<"title" | "slug" | "category" | "author" | "excerpt" | "seoDescription" | "seoTitle" | "intro", string>>;
  sections: EditSection[];
  faqs: EditFaq[];
  skipped: string[];
}

const escape = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

const META: Record<string, keyof Imported["fields"] | "keyword"> = {
  title: "title", slug: "slug", category: "category", author: "author", excerpt: "excerpt",
  description: "seoDescription", "meta description": "seoDescription", "seo title": "seoTitle", "meta title": "seoTitle", "primary keyword": "keyword",
};

/**
 * Reads the HTML exported from a Google Doc. Only text, bold, italic, underline and links are
 * rebuilt, so nothing else in the pasted HTML can reach the page.
 */
export function parseGoogleDoc(source: string, cloudName: string): Imported {
  const doc = new DOMParser().parseFromString(source, "text/html");
  // Google Docs puts bold and friends in CSS classes rather than tags
  const classes = { b: new Set<string>(), i: new Set<string>(), u: new Set<string>() };
  const css = [...doc.querySelectorAll("style")].map((s) => s.textContent).join("\n");
  for (const [, selector, rules] of css.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
    for (const [, name] of selector.matchAll(/\.([\w-]+)/g)) {
      if (/font-weight:\s*(bold|[6-9]00)/.test(rules)) classes.b.add(name);
      if (/font-style:\s*italic/.test(rules)) classes.i.add(name);
      if (/text-decoration[^;]*underline/.test(rules)) classes.u.add(name);
    }
  }

  const inline = (node: Node, inLink = false): string => {
    if (node.nodeType === Node.TEXT_NODE) return escape(node.textContent ?? "");
    if (!(node instanceof HTMLElement)) return "";
    if (node.tagName === "BR") return "<br>";
    if (node.tagName === "SCRIPT" || node.tagName === "STYLE") return "";
    let href = node.tagName === "A" ? node.getAttribute("href") ?? "" : "";
    // Exported links are wrapped in a google.com redirect
    if (href.startsWith("https://www.google.com/url?")) href = new URL(href).searchParams.get("q") ?? "";
    if (!/^(https?:|mailto:|tel:)/i.test(href)) href = "";
    let out = [...node.childNodes].map((c) => inline(c, inLink || Boolean(href))).join("");
    if (!out) return "";
    const has = (kind: keyof typeof classes) => [...node.classList].some((c) => classes[kind].has(c));
    if (/^(B|STRONG)$/.test(node.tagName) || has("b") || /^(bold|[6-9]00)$/.test(node.style.fontWeight)) out = `<b>${out}</b>`;
    if (/^(I|EM)$/.test(node.tagName) || has("i") || node.style.fontStyle === "italic") out = `<i>${out}</i>`;
    if (!inLink && !href && (node.tagName === "U" || has("u") || node.style.textDecoration.includes("underline"))) out = `<u>${out}</u>`;
    return href ? `<a href="${escape(href)}">${out}</a>` : out;
  };

  const result: Imported = { fields: {}, sections: [], faqs: [], skipped: [] };
  const intro: string[] = [];
  let section: EditSection | null = null;
  let faqMode = false;
  let seenH2 = false;
  let keyword = "";
  const current = () => {
    if (!section) result.sections.push((section = { key: uid(), heading: "", blocks: [] }));
    return section;
  };
  const add = (block: EditBlock) => current().blocks.push(block);
  const answer = (html: string) => {
    const faq = result.faqs.at(-1);
    if (faq) faq.answer += (faq.answer ? "\n" : "") + html;
  };
  const image = (url: string, alt = "", caption = "") => {
    if (cloudName && url.startsWith(`https://res.cloudinary.com/${cloudName}/image/upload/`)) add({ ...newBlock("image"), url, alt, caption });
    else result.skipped.push(alt ? `${alt} (${url.slice(0, 80)})` : url.slice(0, 80));
  };

  const read = (el: Element) => {
    const tag = el.tagName;
    const text = (el.textContent ?? "").replace(/\s+/g, " ").trim();
    if (tag === "H1" || (tag === "P" && el.classList.contains("title"))) {
      if (text) result.fields.title = text;
    } else if (tag === "H2") {
      if (!text) return;
      seenH2 = true;
      faqMode = /\bfaqs?\b|frequently asked/i.test(text);
      section = null;
      if (!faqMode) result.sections.push((section = { key: uid(), heading: text, blocks: [] }));
    } else if (tag === "H3") {
      if (!text) return;
      if (faqMode) result.faqs.push({ key: uid(), question: text, answer: "" });
      else add({ ...newBlock("subheading"), text });
    } else if (tag === "P") {
      const meta = text.match(/^([a-z ]+?)\s*:\s*-\s*(.+)$/i);
      const name = meta?.[1].toLowerCase();
      if (meta && name === "image") {
        const [url, alt, caption] = meta[2].split("|").map((s) => s.trim());
        image(url, alt, caption);
        return;
      }
      if (meta && name && META[name]) {
        const field = META[name];
        if (field === "keyword") keyword = meta[2];
        else result.fields[field] = meta[2];
        return;
      }
      if (text) {
        if (faqMode) answer(inline(el).trim());
        else if (!seenH2) intro.push(text);
        else add({ ...newBlock("paragraph"), html: inline(el).trim() });
      }
      el.querySelectorAll("img").forEach((img) => image(img.getAttribute("src") ?? "", img.getAttribute("alt") ?? ""));
    } else if (tag === "UL" || tag === "OL") {
      const items = [...el.querySelectorAll("li")].map((li) => inline(li).trim()).filter(Boolean);
      if (!items.length) return;
      if (faqMode) answer(items.map((i) => `• ${i}`).join("\n"));
      else add({ ...newBlock("list"), ordered: tag === "OL", items: items.join("\n") });
    } else if (tag === "IMG") {
      image(el.getAttribute("src") ?? "", el.getAttribute("alt") ?? "");
    } else {
      [...el.children].forEach(read);
    }
  };
  [...doc.body.children].forEach(read);

  if (intro.length) result.fields.intro = intro.join("\n\n");
  if (keyword && !result.fields.seoTitle) result.fields.seoTitle = keyword;
  if (result.fields.excerpt) result.fields.excerpt = result.fields.excerpt.split(/\s+/).slice(0, 30).join(" ");
  result.faqs = result.faqs.filter((f) => f.answer);
  return result;
}
