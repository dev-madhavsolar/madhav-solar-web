import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";

import { CACHE_TAGS, type CacheTag } from "@/lib/api/public";

function matchesSecret(given: string | null) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || !given) return false;

  const expected = Buffer.from(secret);
  const actual = Buffer.from(given);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

/**
 * Called by madhav-api after an admin edit, so the public pages show it on the next
 * visit rather than when their timer next runs. The stale copy is dropped outright
 * rather than served once more: an admin checking their edit should see it.
 */
export async function POST(request: Request) {
  if (!matchesSecret(request.headers.get("x-revalidate-secret"))) {
    return Response.json({ message: "Not allowed" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { tags?: unknown } | null;
  const tags = Array.isArray(body?.tags)
    ? body.tags.filter((tag): tag is CacheTag => CACHE_TAGS.includes(tag as CacheTag))
    : [];

  for (const tag of tags) {
    revalidateTag(tag, { expire: 0 });
  }

  return Response.json({ revalidated: tags });
}
