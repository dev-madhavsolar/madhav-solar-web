import type { ProductQuery } from "@/lib/api/public";

export const SORT_OPTIONS = [
  { value: "featured", label: "Popular first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name: A to Z" },
  { value: "newest", label: "Newest first" },
] as const;

const SORT_VALUES = new Set<string>(SORT_OPTIONS.map((option) => option.value));

export type RawSearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function toAmount(value: string | string[] | undefined) {
  const parsed = Number(first(value));
  return first(value) && Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

export function toPage(value: string | string[] | undefined) {
  const parsed = Number(first(value));
  return Number.isInteger(parsed) && parsed >= 1 ? parsed : 1;
}

export interface ProductFilterState {
  q: string;
  categories: string[];
  minPrice?: number;
  maxPrice?: number;
  sort: string;
  page: number;
}

/**
 * URLs are public input: anything a link or crawler can put in the query string is
 * reduced to valid values here, so a bad parameter shows the catalogue rather than
 * reaching the API and failing as a 500.
 */
export function parseProductFilters(params: RawSearchParams): ProductFilterState {
  const rawCategory = params.category;
  const categories = (Array.isArray(rawCategory) ? rawCategory : rawCategory ? [rawCategory] : [])
    .filter((slug) => /^[a-z0-9-]{1,120}$/.test(slug))
    .slice(0, 50);
  const sort = first(params.sort) ?? "";

  return {
    q: (first(params.q) ?? "").trim().slice(0, 100),
    categories,
    minPrice: toAmount(params.minPrice),
    maxPrice: toAmount(params.maxPrice),
    sort: SORT_VALUES.has(sort) ? sort : "featured",
    page: toPage(params.page),
  };
}

export function toProductQuery(filters: ProductFilterState, pageSize = 12): ProductQuery {
  return {
    q: filters.q || undefined,
    category: filters.categories,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    sort: filters.sort === "featured" ? undefined : filters.sort,
    page: filters.page,
    pageSize,
  };
}

/** Anything that narrows or reorders the list makes a page search engines should skip. */
export function hasActiveFilters(filters: ProductFilterState) {
  return Boolean(
    filters.q ||
      filters.categories.length ||
      filters.minPrice !== undefined ||
      filters.maxPrice !== undefined ||
      filters.sort !== "featured",
  );
}

/** The URL for these filters. Empty values are left out, so one view has one address. */
export function productsHref(filters: Partial<ProductFilterState>) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  for (const category of filters.categories ?? []) params.append("category", category);
  if (filters.minPrice !== undefined) params.set("minPrice", String(filters.minPrice));
  if (filters.maxPrice !== undefined) params.set("maxPrice", String(filters.maxPrice));
  if (filters.sort && filters.sort !== "featured") params.set("sort", filters.sort);
  if (filters.page && filters.page > 1) params.set("page", String(filters.page));
  const text = params.toString();
  return text ? `/products?${text}` : "/products";
}
