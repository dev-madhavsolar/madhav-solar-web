import type {
  BlogPost,
  BlogPostDetail,
  Category,
  GalleryItem,
  Paginated,
  Product,
  ProductDetail,
  ProductList,
  SitemapEntries,
} from "./types";

export const API_INTERNAL_URL =
  process.env.API_INTERNAL_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export const CACHE_TAGS = ["catalog", "blog", "gallery"] as const;
export type CacheTag = (typeof CACHE_TAGS)[number];

/** Pages refresh this often on their own; admin edits refresh them at once. */
const REVALIDATE_SECONDS = 300;

class NotFoundError extends Error {}

async function getJson<T>(path: string, tag: CacheTag | readonly CacheTag[]): Promise<T> {
  const response = await fetch(`${API_INTERNAL_URL}${path}`, {
    next: { revalidate: REVALIDATE_SECONDS, tags: typeof tag === "string" ? [tag] : [...tag] },
  });

  if (response.status === 404) throw new NotFoundError(path);
  if (!response.ok) throw new Error(`API ${response.status} for ${path}`);

  return response.json() as Promise<T>;
}

/**
 * A read that fails must not render as an empty page: search engines would index
 * "no products" and a cached copy would outlive the outage. So failures throw, and
 * Next keeps serving the last good page or shows the error page with a 500.
 *
 * The one exception is `next build` without a running API, where pages are built
 * empty and refreshed by their first visitor, so a deploy doesn't depend on order.
 */
async function orBuildFallback<T>(read: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await read();
  } catch (error) {
    if (process.env.NEXT_PHASE === "phase-production-build") {
      console.warn(`Building without API data: ${(error as Error).message}`);
      return fallback;
    }
    throw error;
  }
}

async function orNull<T>(read: () => Promise<T>): Promise<T | null> {
  try {
    return await read();
  } catch (error) {
    if (error instanceof NotFoundError) return null;
    if (process.env.NEXT_PHASE === "phase-production-build") return null;
    throw error;
  }
}

export interface ProductQuery {
  page?: number;
  pageSize?: number;
  q?: string;
  category?: string[];
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  featured?: boolean;
}

function toQuery(query: object): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === "") continue;
    if (Array.isArray(value)) {
      for (const entry of value) params.append(key, String(entry));
    } else {
      params.set(key, String(value));
    }
  }
  const text = params.toString();
  return text ? `?${text}` : "";
}

const EMPTY_PRODUCTS: ProductList = {
  data: [],
  total: 0,
  page: 1,
  pageSize: 12,
  priceBounds: { min: 0, max: 0 },
};

export function getProducts(query: ProductQuery = {}) {
  return orBuildFallback(
    () => getJson<ProductList>(`/public/products${toQuery(query)}`, "catalog"),
    EMPTY_PRODUCTS,
  );
}

export function getProduct(slug: string) {
  return orNull(() =>
    getJson<ProductDetail>(`/public/products/${encodeURIComponent(slug)}`, "catalog"),
  );
}

export function getFeaturedProducts(limit = 8): Promise<Product[]> {
  return getProducts({ featured: true, pageSize: limit }).then((result) => result.data);
}

export function getCategories() {
  return orBuildFallback(() => getJson<Category[]>("/public/categories", "catalog"), []);
}

export function getCategory(slug: string) {
  return orNull(() =>
    getJson<Category>(`/public/categories/${encodeURIComponent(slug)}`, "catalog"),
  );
}

export function getPosts(query: { page?: number; pageSize?: number; tag?: string } = {}) {
  return orBuildFallback(
    () => getJson<Paginated<BlogPost>>(`/public/blog${toQuery(query)}`, "blog"),
    { data: [], total: 0, page: 1, pageSize: 9 },
  );
}

export function getPost(slug: string) {
  return orNull(() =>
    getJson<BlogPostDetail>(`/public/blog/${encodeURIComponent(slug)}`, "blog"),
  );
}

export function getGallery() {
  return orBuildFallback(() => getJson<GalleryItem[]>("/public/gallery", "gallery"), []);
}

export function getSitemapEntries() {
  return orBuildFallback(() => getJson<SitemapEntries>("/public/sitemap", CACHE_TAGS), {
    categories: [],
    products: [],
    posts: [],
    gallery: [],
  });
}
