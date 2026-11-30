import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { JsonLd } from "@/components/common/json-ld";
import { CtaBand } from "@/components/marketing/cta-band";
import { PageBanner } from "@/components/marketing/page-banner";
import { Pagination } from "@/components/marketing/pagination";
import { ProductCard } from "@/components/marketing/product-card";
import { ProductFilters } from "@/features/products/product-filters";
import { toPage, type RawSearchParams } from "@/features/products/query";
import { getCategories, getCategory, getProducts } from "@/lib/api/public";
import { pageMetadata, productListSchema } from "@/lib/seo";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<RawSearchParams>;
};

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = toPage((await searchParams).page);
  const category = await getCategory(slug);
  if (!category) return {};

  const path = `/products/category/${slug}`;
  const title = category.metaTitle || `${category.name} – Price & Range`;

  return pageMetadata({
    title: page > 1 ? `${title} – Page ${page}` : title,
    absoluteTitle: Boolean(category.metaTitle) && page === 1,
    description:
      category.metaDescription ||
      `${category.description} Direct from the manufacturer in Rajkot, Gujarat. See prices and enquire on WhatsApp.`,
    path: page > 1 ? `${path}?page=${page}` : path,
    image: category.image?.url,
    imageAlt: category.image?.alt,
    imageEyebrow: "Products",
  });
}

export default async function CategoryPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const page = toPage((await searchParams).page);

  const [category, categories, result] = await Promise.all([
    getCategory(slug),
    getCategories(),
    getProducts({ category: [slug], page }),
  ]);

  if (!category) notFound();

  const pageCount = Math.ceil(result.total / result.pageSize);
  if (page > 1 && page > pageCount) notFound();

  const path = `/products/category/${slug}`;

  return (
    <>
      <PageBanner
        crumbs={[
          { name: "Products", path: "/products" },
          { name: category.name, path },
        ]}
        title={category.name}
        description={category.description}
      />

      <div className="container-site grid gap-6 py-10 lg:grid-cols-[17.5rem_1fr] lg:gap-8 lg:py-14">
        <aside aria-label="Product filters" className="lg:sticky lg:top-24 lg:self-start">
          <ProductFilters
            categories={categories}
            filters={{ q: "", categories: [slug], sort: "featured", page: 1 }}
            priceBounds={result.priceBounds}
            total={result.total}
          />
        </aside>

        <div>
          <h2 className="sr-only">{category.name} products</h2>
          <p className="mb-5 text-sm text-muted-foreground">
            {result.total} {result.total === 1 ? "product" : "products"} in this range
          </p>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
            {result.data.map((product, index) => (
              <ProductCard key={product.id} product={product} delay={(index % 3) * 50} aboveFold={index < 3} />
            ))}
          </div>

          <Pagination
            page={page}
            pageCount={pageCount}
            hrefFor={(target) => (target > 1 ? `${path}?page=${target}` : path)}
          />

          <nav aria-label="Other product categories" className="mt-14 border-t border-border pt-8">
            <h2 className="mb-4 text-lg font-semibold">Browse other ranges</h2>
            <ul className="flex flex-wrap gap-2">
              {categories
                .filter((other) => other.slug !== slug)
                .map((other) => (
                  <li key={other.id}>
                    <Link
                      href={`/products/category/${other.slug}`}
                      className="block rounded-full border border-border bg-card px-3.5 py-2 text-sm font-medium transition-colors hover:border-primary hover:text-primary"
                    >
                      {other.name}
                    </Link>
                  </li>
                ))}
            </ul>
          </nav>
        </div>
      </div>

      <CtaBand />

      <JsonLd schema={productListSchema({ name: category.name, path, products: result.data })} />
    </>
  );
}
