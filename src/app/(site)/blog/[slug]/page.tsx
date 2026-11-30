import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { JsonLd } from "@/components/common/json-ld";
import { Breadcrumbs } from "@/components/marketing/breadcrumbs";
import { CtaBand } from "@/components/marketing/cta-band";
import { Markdown } from "@/components/marketing/markdown";
import { Reveal } from "@/components/motion/reveal";
import { getPost, getPosts } from "@/lib/api/public";
import { formatDate, readingMinutes } from "@/lib/format";
import { articleSchema, pageMetadata } from "@/lib/seo";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const { data } = await getPosts({ pageSize: 50 });
  return data.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};

  return pageMetadata({
    title: post.metaTitle || post.title,
    absoluteTitle: Boolean(post.metaTitle),
    description: post.metaDescription || post.excerpt,
    path: `/blog/${post.slug}`,
    keywords: post.tags,
    type: "article",
    publishedTime: post.publishedAt ?? undefined,
    modifiedTime: post.updatedAt,
    image: post.cover?.url,
    imageAlt: post.cover?.alt,
    imageEyebrow: "Blog",
  });
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  return (
    <>
      <article className="container-site max-w-4xl py-8 lg:py-12">
        <Breadcrumbs
          className="mb-6"
          crumbs={[
            { name: "Blog", path: "/blog" },
            { name: post.title, path: `/blog/${post.slug}` },
          ]}
        />

        <Reveal immediate as="header" className="flex flex-col gap-4">
          <h1 className="text-3xl leading-tight font-semibold tracking-tight sm:text-5xl">{post.title}</h1>
          <p className="text-lg leading-relaxed text-muted-foreground">{post.excerpt}</p>
          <p className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{post.author}</span>
            {post.publishedAt ? (
              <>
                <span aria-hidden>·</span>
                <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
              </>
            ) : null}
            <span aria-hidden>·</span>
            {readingMinutes(post.content)} min read
          </p>
        </Reveal>

        {post.cover ? (
          <Reveal immediate delay={70} shift={0} className="mt-8 overflow-hidden rounded-2xl border border-border bg-muted">
            <Image
              src={post.cover.url}
              alt={post.cover.alt}
              width={post.cover.width}
              height={post.cover.height}
              preload
              sizes="(min-width: 896px) 832px, 92vw"
              className="h-auto w-full"
            />
          </Reveal>
        ) : null}

        <div className="prose prose-lg prose-site mt-10 max-w-none prose-headings:font-semibold prose-headings:tracking-tight prose-img:rounded-xl">
          <Markdown content={post.content} />
        </div>

        {post.tags.length ? (
          <ul aria-label="Tags" className="mt-10 flex flex-wrap gap-2 border-t border-border pt-6">
            {post.tags.map((tag) => (
              <li key={tag} className="rounded-full bg-accent px-3 py-1 text-sm font-medium text-accent-foreground">
                {tag}
              </li>
            ))}
          </ul>
        ) : null}
      </article>

      {post.related.length ? (
        <section className="bg-muted py-14">
          <div className="container-site">
            <h2 className="mb-6 text-2xl font-semibold">Keep reading</h2>
            <ul className="grid gap-5 md:grid-cols-3">
              {post.related.map((related) => (
                <li key={related.id} className="group relative rounded-xl border border-border bg-card p-5 transition-colors hover:border-brand/60">
                  <h3 className="font-sans leading-snug font-semibold">
                    <Link href={`/blog/${related.slug}`} className="after:absolute after:inset-0 group-hover:text-primary">
                      {related.title}
                    </Link>
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{related.excerpt}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <CtaBand />

      <JsonLd schema={articleSchema(post)} />
    </>
  );
}
