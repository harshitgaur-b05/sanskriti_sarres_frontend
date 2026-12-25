import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Admin and checkout use "noindex" instead of a block: a crawler has to open a page to see that rule.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // Everyone is already allowed by "*"; AI search crawlers are named to make that explicit.
      {
        userAgent: ["OAI-SearchBot", "ChatGPT-User", "GPTBot", "Claude-SearchBot", "Claude-User", "ClaudeBot", "PerplexityBot", "Google-Extended", "Applebot", "Bingbot"],
        allow: "/",
      },
      { userAgent: "*", allow: "/" },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
