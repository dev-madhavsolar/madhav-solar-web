"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDownIcon, SearchIcon, SlidersHorizontalIcon } from "lucide-react";

import type { Category } from "@/lib/api/types";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

import { SORT_OPTIONS, productsHref, type ProductFilterState } from "./query";

const fieldClass =
  "h-10 w-full rounded-lg border border-input bg-white px-3 text-sm transition-colors placeholder:text-muted-foreground focus-visible:border-primary focus-visible:outline-none";

/**
 * A plain GET form, so filtering works without JavaScript. With it, each change
 * applies at once through client navigation rather than a full reload, and the URL
 * is kept tidy, without the blank parameters a browser would submit.
 */
export function ProductFilters({
  categories,
  filters,
  priceBounds,
  total,
}: {
  categories: Category[];
  filters: ProductFilterState;
  priceBounds: { min: number; max: number };
  total: number;
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();
  // Phones only: there the panel starts collapsed so products aren't pushed off the first screen.
  const [expanded, setExpanded] = useState(false);

  function apply() {
    const form = formRef.current;
    if (!form) return;
    const data = new FormData(form);
    const amount = (name: string) => {
      const value = String(data.get(name) ?? "").trim();
      return value === "" || Number.isNaN(Number(value)) ? undefined : Number(value);
    };

    const href = productsHref({
      q: String(data.get("q") ?? "").trim(),
      categories: data.getAll("category").map(String),
      minPrice: amount("minPrice"),
      maxPrice: amount("maxPrice"),
      sort: String(data.get("sort") ?? "featured"),
    });
    startTransition(() => router.push(href, { scroll: false }));
  }

  const activeCount =
    filters.categories.length +
    (filters.minPrice !== undefined ? 1 : 0) +
    (filters.maxPrice !== undefined ? 1 : 0) +
    (filters.q ? 1 : 0);

  return (
    <form
      ref={formRef}
      action="/products"
      method="get"
      aria-busy={pending}
      onSubmit={(event) => {
        event.preventDefault();
        apply();
      }}
      className={cn("transition-opacity duration-base", pending && "opacity-60")}
    >
      <div className="rounded-xl border border-border bg-card">
        <button
          type="button"
          onClick={() => setExpanded((open) => !open)}
          aria-expanded={expanded}
          aria-controls="product-filter-fields"
          className="flex w-full items-center justify-between gap-3 p-4 font-semibold lg:hidden"
        >
          <span className="flex items-center gap-2">
            <SlidersHorizontalIcon className="size-4" aria-hidden />
            Filter &amp; sort
            {activeCount ? (
              <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">{activeCount}</span>
            ) : null}
          </span>
          <span className="flex items-center gap-2 text-sm font-normal text-muted-foreground">
            {total} products
            <ChevronDownIcon className={cn("size-4 transition-transform duration-base", expanded && "rotate-180")} aria-hidden />
          </span>
        </button>
        <div
          id="product-filter-fields"
          className={cn("border-t border-border p-4 lg:block lg:border-t-0 lg:p-5", expanded ? "block" : "hidden")}
        >
          <FilterFields categories={categories} filters={filters} priceBounds={priceBounds} onChange={apply} />
        </div>
        {/* Without JavaScript the toggle can't work, so the fields stay open. */}
        <noscript>
          <style>{"#product-filter-fields{display:block!important}"}</style>
        </noscript>
      </div>
    </form>
  );
}

function FilterFields({
  categories,
  filters,
  priceBounds,
  onChange,
}: {
  categories: Category[];
  filters: ProductFilterState;
  priceBounds: { min: number; max: number };
  onChange: () => void;
}) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <label htmlFor="filter-q" className="text-sm font-semibold">
          Search
        </label>
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            id="filter-q"
            type="search"
            name="q"
            defaultValue={filters.q}
            key={`q-${filters.q}`}
            placeholder="Nozzle, clamp, timer…"
            className={cn(fieldClass, "pl-9")}
            maxLength={100}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="filter-sort" className="text-sm font-semibold">
          Sort by
        </label>
        <select
          id="filter-sort"
          name="sort"
          defaultValue={filters.sort}
          key={`sort-${filters.sort}`}
          onChange={onChange}
          className={fieldClass}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-semibold">Category</legend>
        {categories.map((category) => (
          <label key={category.id} className="flex cursor-pointer items-start gap-2.5 text-sm">
            <input
              type="checkbox"
              name="category"
              value={category.slug}
              defaultChecked={filters.categories.includes(category.slug)}
              key={`${category.slug}-${filters.categories.includes(category.slug)}`}
              onChange={onChange}
              className="mt-0.5 size-4 shrink-0 accent-primary"
            />
            <span className="flex-1 leading-snug">{category.name}</span>
            <span className="text-xs text-muted-foreground">{category.productCount}</span>
          </label>
        ))}
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-semibold">Price</legend>
        <div className="flex items-center gap-2">
          <input
            type="number"
            name="minPrice"
            min={0}
            inputMode="numeric"
            aria-label="Minimum price in rupees"
            defaultValue={filters.minPrice}
            key={`min-${filters.minPrice}`}
            placeholder="Min ₹"
            onBlur={(event) => {
              if (event.target.value !== String(filters.minPrice ?? "")) onChange();
            }}
            className={fieldClass}
          />
          <span aria-hidden className="text-muted-foreground">–</span>
          <input
            type="number"
            name="maxPrice"
            min={0}
            inputMode="numeric"
            aria-label="Maximum price in rupees"
            defaultValue={filters.maxPrice}
            key={`max-${filters.maxPrice}`}
            placeholder="Max ₹"
            onBlur={(event) => {
              if (event.target.value !== String(filters.maxPrice ?? "")) onChange();
            }}
            className={fieldClass}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          {formatPrice(priceBounds.min)} to {formatPrice(priceBounds.max)} across the catalogue
        </p>
      </fieldset>

      <div className="flex items-center gap-2">
        <button
          type="submit"
          className="h-10 flex-1 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-[#256f23]"
        >
          Apply
        </button>
        <Link
          href="/products"
          scroll={false}
          className="flex h-10 items-center rounded-lg border border-border px-4 text-sm font-medium transition-colors hover:border-primary hover:text-primary"
        >
          Clear
        </Link>
      </div>
    </div>
  );
}
