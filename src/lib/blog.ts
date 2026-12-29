/** Blog shapes shared by the public pages and the admin editor. */
export type Block =
  | { type: "paragraph"; html: string }
  | { type: "subheading"; text: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "table"; rows: string[][] }
  | { type: "image"; url: string; alt: string; caption?: string; size: "full" | "medium"; width?: number; height?: number };

export interface Section {
  heading: string;
  blocks: Block[];
}

export interface Faq {
  question: string;
  answer: string;
}

export interface BlogPost {
  _id?: string;
  id: string;
  title: string;
  slug: string;
  intro?: string;
  excerpt?: string;
  category?: string;
  tags?: string[];
  author?: string;
  heroImage?: { url: string; alt?: string; publicId?: string };
  sections?: Section[];
  faqs?: Faq[];
  seoTitle?: string;
  seoDescription?: string;
  productIds?: string[];
  isActive?: boolean;
  priority?: number;
  publishDate?: string;
  readMinutes?: number;
  createdAt: string;
  updatedAt?: string;
}

/** Asks Cloudinary for a web-sized copy, keeping any transformations already in the link. */
export const blogImageUrl = (url: string) =>
  url.includes("res.cloudinary.com") ? url.replace("/image/upload/", "/image/upload/f_auto,q_auto,w_1200,c_limit/") : url;

export const blogDate = (post: BlogPost) =>
  new Date(post.publishDate || post.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
