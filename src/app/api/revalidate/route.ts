import { revalidatePath, revalidateTag } from "next/cache";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

/** Called by the admin panel after a post changes, so the site shows it straight away. */
export async function POST(request: Request) {
  // Only a signed-in admin: the shop's server is asked to check the token
  const check = await fetch(`${BACKEND_URL}/api/admin/blogs`, {
    headers: { Authorization: request.headers.get("authorization") ?? "" },
    cache: "no-store",
  });
  if (!check.ok) return Response.json({ message: "Not allowed" }, { status: 401 });

  revalidateTag("blogs", { expire: 0 });
  for (const path of ["/", "/blog", "/sitemap.xml", "/llms.txt"]) revalidatePath(path);
  revalidatePath("/blog/[slug]", "page");
  return Response.json({ revalidated: true });
}
