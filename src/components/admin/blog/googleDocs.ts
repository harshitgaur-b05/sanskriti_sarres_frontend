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
 * Turns copied or exported HTML (Google Docs, Google Sheets, Word, web pages) into blog blocks. Only
 * text, bold, italic, underline and links are rebuilt, so nothing else in the source can reach the page.
 * `have` says which fields the post already has, so pasted text is never dropped in favour of them.
 */
export function parseGoogleDoc(source: string, cloudName: string, have: { title?: string; intro?: string } = {}): Imported {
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
    // Google Docs wraps everything it copies in a <b> that is not bold
    const plainWeight = /^(normal|[1-5]00)$/.test(node.style.fontWeight);
    if ((/^(B|STRONG)$/.test(node.tagName) && !plainWeight) || has("b") || /^(bold|[6-9]00)$/.test(node.style.fontWeight)) out = `<b>${out}</b>`;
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

  const BLOCKS = "p,h1,h2,h3,h4,h5,h6,ul,ol,table,img,div";
  // Paragraphs before the first heading become the intro, but only for a whole article on an empty post
  const useIntro = !have.intro && doc.body.querySelector("h2") !== null;
  let hasTitle = Boolean(have.title);

  const startSection = (heading: string) => {
    seenH2 = true;
    faqMode = /\bfaqs?\b|frequently asked/i.test(heading);
    section = null;
    if (!faqMode) result.sections.push((section = { key: uid(), heading, blocks: [] }));
  };

  const paragraph = (text: string, html: string) => {
    const meta = text.match(/^([a-z ]+?)\s*:\s*-\s*(.+)$/i);
    const name = meta?.[1].toLowerCase();
    if (meta && name === "image") {
      const [url, alt, caption] = meta[2].split("|").map((s) => s.trim());
      return image(url, alt, caption);
    }
    if (meta && name && META[name]) {
      const field = META[name];
      if (field === "keyword") keyword = meta[2];
      else result.fields[field] = meta[2];
      return;
    }
    if (!text) return;
    if (faqMode) answer(html);
    else if (useIntro && !seenH2) intro.push(text);
    else add({ ...newBlock("paragraph"), html });
  };

  const read = (el: Element) => {
    const tag = el.tagName;
    const text = (el.textContent ?? "").replace(/\s+/g, " ").trim();
    if (tag === "H1" || (tag === "P" && el.classList.contains("title"))) {
      if (!text) return;
      if (hasTitle) return startSection(text);
      result.fields.title = text;
      hasTitle = true;
    } else if (tag === "H2") {
      if (text) startSection(text);
    } else if (/^H[3-6]$/.test(tag)) {
      if (!text) return;
      if (faqMode) result.faqs.push({ key: uid(), question: text, answer: "" });
      else add({ ...newBlock("subheading"), text });
    } else if (tag === "UL" || tag === "OL") {
      const items = [...el.querySelectorAll("li")].map((li) => inline(li).trim()).filter(Boolean);
      if (!items.length) return;
      if (faqMode) answer(items.map((i) => `• ${i}`).join("\n"));
      else add({ ...newBlock("list"), ordered: tag === "OL", items: items.join("\n") });
    } else if (tag === "TABLE") {
      const rows = [...el.querySelectorAll("tr")].map((tr) => [...tr.querySelectorAll("th,td")].map((cell) => inline(cell).trim()));
      // Sheets copies the empty cells around the data too
      const filled = rows.filter((r) => r.some(Boolean));
      const width = Math.max(0, ...filled.map((r) => r.reduce((last, cell, i) => (cell ? i + 1 : last), 0)));
      if (width) add({ ...newBlock("table"), rows: filled.map((r) => Array.from({ length: width }, (_, i) => r[i] ?? "")).map((r, n) => (n ? r : r.map((c) => c.replace(/<\/?b>/g, "")))) });
    } else if (tag === "IMG") {
      image(el.getAttribute("src") ?? "", el.getAttribute("alt") ?? "");
    } else if (tag === "P" || !el.querySelector(BLOCKS)) {
      paragraph(text, inline(el).trim());
      el.querySelectorAll("img").forEach((img) => read(img));
    } else {
      walk(el);
    }
  };

  // Loose words and spans between blocks (a part-paragraph copy) are gathered into one paragraph
  const walk = (parent: Element) => {
    let text = "";
    let html = "";
    const flush = () => {
      paragraph(text.replace(/\s+/g, " ").trim(), html.trim());
      text = html = "";
    };
    parent.childNodes.forEach((node) => {
      const el = node instanceof Element ? node : null;
      if (el && /^(STYLE|SCRIPT|META|TITLE|LINK)$/.test(el.tagName)) return;
      if (el && (el.matches(BLOCKS) || el.querySelector(BLOCKS))) {
        flush();
        read(el);
      } else if (el?.tagName === "BR") {
        flush();
      } else {
        text += node.textContent ?? "";
        html += inline(node);
      }
    });
    flush();
  };
  walk(doc.body);

  if (intro.length) result.fields.intro = intro.join("\n\n");
  if (keyword && !result.fields.seoTitle) result.fields.seoTitle = keyword;
  if (result.fields.excerpt) result.fields.excerpt = result.fields.excerpt.split(/\s+/).slice(0, 30).join(" ");
  result.faqs = result.faqs.filter((f) => f.answer);
  return result;
}

/** Plain text with no formatting: tab-separated lines make a table, other lines make paragraphs. */
export function textToHtml(text: string) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  return lines.length > 1 && lines.every((l) => l.includes("\t"))
    ? `<table>${lines.map((l) => `<tr>${l.split("\t").map((c) => `<td>${escape(c)}</td>`).join("")}</tr>`).join("")}</table>`
    : lines.map((l) => `<p>${escape(l)}</p>`).join("");
}

/** The HTML to convert for a paste: the copied formatting, typed-out HTML code, or plain text. */
export function clipboardHtml(data: DataTransfer) {
  const html = data.getData("text/html");
  const text = data.getData("text/plain");
  // Someone copying HTML code wants the page it describes, not the code
  if (/^\s*<(!doctype|html|h[1-6]|p|div|ul|ol|table)\b/i.test(text)) return text;
  return html || textToHtml(text);
}

/** Whether a paste is more than a bit of text meant for the box being typed in. */
export const isArticle = (html: string) => /<(h[1-6]|table|ul|ol)\b/i.test(html) || (html.match(/<p\b/gi)?.length ?? 0) > 1;
