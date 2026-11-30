import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SearchXIcon } from "lucide-react";

import { JsonLd } from "@/components/common/json-ld";
import { CtaBand } from "@/components/marketing/cta-band";
import { PageBanner } from "@/components/marketing/page-banner";
import { Pagination } from "@/components/marketing/pagination";
import { ProductCard } from "@/components/marketing/product-card";
import { ProductFilters } from "@/features/products/product-filters";
import {
  hasActiveFilters,
  parseProductFilters,
  productsHref,
  toProductQuery,
  type RawSearchParams,
} from "@/features/products/query";
import { getCategories, getProducts } from "@/lib/api/public";
import { pageMetadata, productListSchema } from "@/lib/seo";

type PageProps = { searchParams: Promise<RawSearchParams> };

const TITLE = "Solar Panel Cleaning Products & Prices";
const DESCRIPTION =
  "Buy solar panel cleaning sprinklers, adjustable nozzles, clamps, timers, solenoid valves, filters and brushes direct from the manufacturer in Rajkot. See prices and enquire on WhatsApp.";

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const filters = parseProductFilters(await searchParams);

  // A filtered or sorted view has no content of its own, so it points at the main
  // listing and stays out of the index. Plain page numbers are real pages of it.
  if (hasActiveFilters(filters)) {
    return pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/products", noIndex: true });
  }

  const isFirstPage = filters.page === 1;
  return pageMetadata({
    title: isFirstPage ? TITLE : `${TITLE} – Page ${filters.page}`,
    description: DESCRIPTION,
    path: isFirstPage ? "/products" : `/products?page=${filters.page}`,
    imageEyebrow: "Products",
  });
}

export default async function ProductsPage({ searchParams }: PageProps) {
  const filters = parseProductFilters(await searchParams);
  const [result, categories] = await Promise.all([
    getProducts(toProductQuery(filters)),
    getCategories(),
  ]);

  const pageCount = Math.ceil(result.total / result.pageSize);
  // A page number past the end must not answer 200 with an empty list.
  if (filters.page > 1 && filters.page > pageCount) {
    notFound();
  }

  return (
    <>
      <PageBanner
        crumbs={[{ name: "Products", path: "/products" }]}
        title={
          <>
            Solar panel cleaning <span className="text-outline">products</span>
          </>
        }
        description="Sprinklers, nozzles, clamps, timers and everything between, direct from the manufacturer. Pick a product, choose a quantity and send us your enquiry on WhatsApp."
        image={{ src: "/images/industrial-roof.webp", width: 1200, height: 1200, treatment: "photo" }}
        imageAlt="Blue adjustable nozzle clamped to a solar panel row on an industrial roof"
      />

      <div className="container-site grid gap-6 py-10 lg:grid-cols-[17.5rem_1fr] lg:gap-8 lg:py-14">
        <aside aria-label="Product filters" className="lg:sticky lg:top-24 lg:self-start">
          <ProductFilters
            categories={categories}
            filters={filters}
            priceBounds={result.priceBounds}
            total={result.total}
          />
        </aside>

        <div>
          <h2 className="sr-only">Products</h2>
          <p className="mb-5 text-sm text-muted-foreground" aria-live="polite">
            {result.total === 0
              ? "No products found"
              : `Showing ${(result.page - 1) * result.pageSize + 1}–${Math.min(result.page * result.pageSize, result.total)} of ${result.total} products`}
          </p>

          {result.data.length ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
              {result.data.map((product, index) => (
                <ProductCard key={product.id} product={product} delay={(index % 3) * 50} aboveFold={index < 3} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border px-6 py-16 text-center">
              <SearchXIcon className="size-8 text-muted-foreground" aria-hidden />
              <p className="font-semibold">Nothing matches these filters</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                Try fewer filters, or message us on WhatsApp. If we make it, we will find it for you.
              </p>
            </div>
          )}

          <Pagination
            page={result.page}
            pageCount={pageCount}
            hrefFor={(page) => productsHref({ ...filters, page })}
          />
        </div>
      </div>

      <CtaBand title="Not sure which parts you need?" text="Send us your panel layout and water source, and we will put together the right list of nozzles, clamps and fittings for your plant." />

      {!hasActiveFilters(filters) ? (
        <JsonLd schema={productListSchema({ name: TITLE, path: "/products", products: result.data })} />
      ) : null}
    </>
  );
}
