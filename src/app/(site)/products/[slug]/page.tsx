import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BadgeCheckIcon, FactoryIcon, TruckIcon } from "lucide-react";

import { JsonLd } from "@/components/common/json-ld";
import { Breadcrumbs } from "@/components/marketing/breadcrumbs";
import { Markdown } from "@/components/marketing/markdown";
import { ProductCard } from "@/components/marketing/product-card";
import { SectionHeading } from "@/components/marketing/section-heading";
import { Reveal } from "@/components/motion/reveal";
import { siteConfig } from "@/config/site";
import { EnquiryForm } from "@/features/enquiry/enquiry-form";
import { ProductGallery } from "@/features/products/product-gallery";
import { getProduct, getProducts } from "@/lib/api/public";
import { formatPrice } from "@/lib/format";
import { pageMetadata, productSchema } from "@/lib/seo";

type PageProps = { params: Promise<{ slug: string }> };

const ASSURANCES = [
  { icon: FactoryIcon, text: "Direct from the manufacturer" },
  { icon: TruckIcon, text: "Door delivery across India in 5–7 days" },
  { icon: BadgeCheckIcon, text: "Trusted quality at reasonable rates" },
];

// Rendered ahead of time for what exists at build; anything added later in the admin
// panel is rendered on its first visit and cached in the same way.
export async function generateStaticParams() {
  const { data } = await getProducts({ pageSize: 100 });
  return data.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return {};

  const image = product.images[0];
  return pageMetadata({
    title: product.metaTitle || product.name,
    absoluteTitle: Boolean(product.metaTitle),
    description:
      product.metaDescription ||
      `${product.name}, ${formatPrice(product.price)}. ${product.shortDescription} Direct from the manufacturer, ${siteConfig.name}, Rajkot. Enquire on WhatsApp.`,
    path: `/products/${product.slug}`,
    image: image?.url,
    imageAlt: image?.alt,
    imageEyebrow: product.category.name,
  });
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  return (
    <>
      <article className="container-site py-6 lg:py-10">
        <Breadcrumbs
          className="mb-6"
          crumbs={[
            { name: "Products", path: "/products" },
            { name: product.category.name, path: `/products/category/${product.category.slug}` },
            { name: product.name, path: `/products/${product.slug}` },
          ]}
        />

        <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <ProductGallery images={product.images} name={product.name} />
          </div>

          <div className="flex flex-col gap-5">
            <Reveal immediate delay={40} className="flex flex-col gap-3">
              <Link
                href={`/products/category/${product.category.slug}`}
                className="w-fit text-sm font-semibold text-sun-strong transition-colors hover:text-primary"
              >
                {product.category.name}
              </Link>
              <h1 className="text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">{product.name}</h1>
              <p className="font-display text-3xl font-bold text-primary">{formatPrice(product.price)}</p>
              {product.shortDescription ? (
                <p className="text-lg leading-relaxed text-muted-foreground">{product.shortDescription}</p>
              ) : null}
            </Reveal>

            <Reveal immediate delay={90}>
              <EnquiryForm
                name={product.name}
                slug={product.slug}
                price={product.price}
                imageUrl={product.images[0]?.url ?? null}
              />
            </Reveal>

            <Reveal immediate delay={130} as="ul" className="flex flex-col gap-2.5">
              {ASSURANCES.map((assurance) => (
                <li key={assurance.text} className="flex items-center gap-2.5 text-sm">
                  <assurance.icon className="size-4 shrink-0 text-primary" aria-hidden />
                  {assurance.text}
                </li>
              ))}
            </Reveal>

            {product.description ? (
              <section className="mt-3 border-t border-border pt-6">
                <h2 className="mb-3 text-xl font-semibold">Product details</h2>
                <div className="prose prose-site max-w-none prose-p:leading-relaxed prose-li:my-1">
                  <Markdown content={product.description} />
                </div>
              </section>
            ) : null}
          </div>
        </div>
      </article>

      {product.related.length ? (
        <section className="bg-muted py-14 sm:py-20">
          <div className="container-site flex flex-col gap-8">
            <SectionHeading title="More from this range" />
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {product.related.map((related, index) => (
                <ProductCard key={related.id} product={related} delay={index * 60} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <JsonLd schema={productSchema(product)} />
    </>
  );
}
