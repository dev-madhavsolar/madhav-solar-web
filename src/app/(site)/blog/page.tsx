import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { NewspaperIcon } from "lucide-react";

import { CtaBand } from "@/components/marketing/cta-band";
import { PageBanner } from "@/components/marketing/page-banner";
import { Pagination } from "@/components/marketing/pagination";
import { Reveal } from "@/components/motion/reveal";
import { toPage, type RawSearchParams } from "@/features/products/query";
import { getPosts } from "@/lib/api/public";
import { formatDate, readingMinutes } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";

type PageProps = { searchParams: Promise<RawSearchParams> };

const DESCRIPTION =
  "Practical guides on solar panel cleaning: how often to clean, how sprinkler systems work, water quality, maintenance and getting more generation from your plant.";

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const page = toPage((await searchParams).page);
  const { total } = await getPosts({ page: 1, pageSize: 1 });

  return pageMetadata({
    title: page > 1 ? `Solar Panel Cleaning Blog – Page ${page}` : "Solar Panel Cleaning Blog & Guides",
    description: DESCRIPTION,
    path: page > 1 ? `/blog?page=${page}` : "/blog",
    imageEyebrow: "Blog",
    // An empty listing is a thin page; it is indexed once there is something to read.
    noIndex: total === 0,
  });
}

export default async function BlogPage({ searchParams }: PageProps) {
  const page = toPage((await searchParams).page);
  const { data: posts, total, pageSize } = await getPosts({ page });

  const pageCount = Math.ceil(total / pageSize);
  if (page > 1 && page > pageCount) notFound();

  return (
    <>
      <PageBanner
        crumbs={[{ name: "Blog", path: "/blog" }]}
        title={
          <>
            Solar cleaning <span className="text-outline">blog</span>
          </>
        }
        description="Practical guides for getting the most from your solar plant."
        image={{ src: "/images/be-bright-photo.webp", width: 1000, height: 414, treatment: "photo" }}
        imageAlt="Spray nozzle washing a row of solar panels"
      />

      <section className="container-site py-12 lg:py-16">
        <h2 className="sr-only">Articles</h2>
        {posts.length ? (
          <>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post, index) => (
                <Reveal
                  as="li"
                  key={post.id}
                  delay={(index % 3) * 60}
                  className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-[box-shadow,border-color,transform] duration-base hover:-translate-y-1 hover:border-brand/60 hover:shadow-lift"
                >
                  <div className="aspect-video overflow-hidden bg-muted">
                    {post.cover ? (
                      <Image
                        src={post.cover.url}
                        alt={post.cover.alt}
                        width={post.cover.width}
                        height={post.cover.height}
                        sizes="(min-width: 1024px) 31vw, (min-width: 640px) 47vw, 92vw"
                        className="zoom-on-hover size-full object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="flex flex-1 flex-col gap-2 p-5">
                    <p className="text-xs text-muted-foreground">
                      {post.publishedAt ? formatDate(post.publishedAt) : null} · {readingMinutes(post.content)} min read
                    </p>
                    <h3 className="font-sans text-lg leading-snug font-semibold">
                      <Link href={`/blog/${post.slug}`} className="transition-colors after:absolute after:inset-0 group-hover:text-primary">
                        {post.title}
                      </Link>
                    </h3>
                    <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">{post.excerpt}</p>
                  </div>
                </Reveal>
              ))}
            </ul>
            <Pagination
              page={page}
              pageCount={pageCount}
              hrefFor={(target) => (target > 1 ? `/blog?page=${target}` : "/blog")}
            />
          </>
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border px-6 py-20 text-center">
            <NewspaperIcon className="size-8 text-muted-foreground" aria-hidden />
            <p className="font-semibold">Our first articles are on their way</p>
          </div>
        )}
      </section>

      <CtaBand />
    </>
  );
}
