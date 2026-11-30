import { API_INTERNAL_URL } from "@/lib/api/public";

/**
 * Serves uploaded images from this site's own domain, so `/media/<name>.webp` is
 * the address in the HTML, the sitemap and structured data, whichever host stores
 * the file. In production Nginx can answer this path from the API directly.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const upstream = await fetch(`${API_INTERNAL_URL}/media/${encodeURIComponent(file)}`);

  if (!upstream.ok || !upstream.body) {
    return new Response("Not found", { status: upstream.status === 404 ? 404 : 502 });
  }

  // The API marks the JPEG copies made for social networks as not for image search.
  const robots = upstream.headers.get("x-robots-tag");

  return new Response(upstream.body, {
    headers: {
      "Content-Type": upstream.headers.get("content-type") ?? "image/webp",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      ...(robots ? { "X-Robots-Tag": robots } : {}),
    },
  });
}
