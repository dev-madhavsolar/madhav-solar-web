import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRightIcon, ArrowUpRightIcon, QuoteIcon, RadioTowerIcon } from "lucide-react";

import { CategoryCard } from "@/components/marketing/category-card";
import { CtaAnchor, CtaLink } from "@/components/marketing/cta-link";
import { CtaBand } from "@/components/marketing/cta-band";
import { FaqList } from "@/components/marketing/faq-list";
import { Hero } from "@/components/marketing/hero";
import { NotchFrame } from "@/components/marketing/motifs";
import { ProcessSteps } from "@/components/marketing/process-steps";
import { ProductCard } from "@/components/marketing/product-card";
import { SectionHeading } from "@/components/marketing/section-heading";
import { SoilingSection } from "@/components/marketing/soiling-section";
import { StatsBand } from "@/components/marketing/stats-band";
import { SystemSection } from "@/components/marketing/system-section";
import { Marquee } from "@/components/motion/marquee";
import { Reveal } from "@/components/motion/reveal";
import { cleaningServices, faqs, testimonials, whyChooseUs } from "@/config/content";
import { robotImages } from "@/config/robot";
import { siteConfig } from "@/config/site";
import { getCategories, getFeaturedProducts, getGallery, getPosts } from "@/lib/api/public";
import { formatDate } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Solar Panel Cleaning Systems Manufacturer in India | Madhav Solar",
  absoluteTitle: true,
  description:
    "Manufacturer of automatic solar panel cleaning systems: sprinklers, nozzles, clamps and timer controllers. Direct from Rajkot, Gujarat, supplying across India.",
  path: "",
  keywords: [
    "solar panel cleaning system",
    "solar panel cleaning sprinkler",
    "solar panel cleaning nozzle",
    "solar panel cleaning clamp",
    "automatic solar panel cleaning",
    "solar panel cleaning equipment manufacturer",
    "Rajkot",
    "Gujarat",
  ],
});

const PRODUCT_TYPES = [
  "180° sprinklers",
  "Adjustable nozzles",
  "Universal clamp sets",
  "G.I. & S.S. hanger clamps",
  "Automatic timers",
  "Solenoid valves",
  "Screen filters",
  "Water drainage clips",
  "Telescopic brushes",
  "Lateral pipe & fittings",
];

export default async function HomePage() {
  const [categories, featured, gallery, posts] = await Promise.all([
    getCategories(),
    getFeaturedProducts(8),
    getGallery(),
    getPosts({ pageSize: 3 }),
  ]);

  return (
    <>
      <Hero />

      <div className="border-y border-border bg-muted py-4">
        <Marquee durationSeconds={38}>
          {PRODUCT_TYPES.map((type) => (
            <li key={type} className="flex items-center gap-6 pr-6 text-sm font-medium whitespace-nowrap text-muted-foreground">
              {type}
              <span aria-hidden className="size-1.5 rounded-full bg-brand" />
            </li>
          ))}
        </Marquee>
      </div>

      <SoilingSection />

      <section className="bg-muted py-16 sm:py-24">
        <div className="container-site flex flex-col gap-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow="What we make"
              title="Everything a solar panel cleaning line needs"
              description="Twelve product ranges, from the sprinkler on the panel to the timer on the wall."
            />
            <Reveal>
              <CtaLink href="/products" variant="outline">
                View all products
                <ArrowRightIcon />
              </CtaLink>
            </Reveal>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category, index) => (
              <CategoryCard key={category.id} category={category} delay={(index % 3) * 60} />
            ))}
          </div>
        </div>
      </section>

      {featured.length ? (
        <section className="container-site flex flex-col gap-10 py-16 sm:py-24">
          <SectionHeading
            eyebrow="Popular products"
            title="Chosen most often by installers and plant owners"
          />
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {featured.map((product, index) => (
              <ProductCard key={product.id} product={product} delay={(index % 4) * 60} />
            ))}
          </div>
        </section>
      ) : null}

      <SystemSection />

      <section className="container-site grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-2 lg:gap-20">
        <div className="flex flex-col gap-6">
          <SectionHeading
            eyebrow="Prefer to clean by hand?"
            title="Water-fed brushes that reach the whole array from the ground"
            description="A monthly brush clean brings back the generation sprinklers alone can't. Our telescopic brushes connect straight to a garden hose, and their soft, UV-treated bristles won't scratch the glass."
          />
          <Reveal className="flex flex-wrap gap-3">
            <CtaLink href="/products/category/solar-panel-cleaning-nylon-brush-1">
              See cleaning brushes
              <ArrowRightIcon />
            </CtaLink>
          </Reveal>
        </div>
        <Reveal shift={0} scale={0.97}>
          <NotchFrame className="aspect-[5/4]">
            <Image
              src="/images/brush-kit.webp"
              alt="Water-fed telescopic brush cleaning a rooftop solar panel array"
              width={1400}
              height={1094}
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="size-full object-cover"
            />
          </NotchFrame>
        </Reveal>
      </section>

      <section className="bg-muted py-16 sm:py-24">
        <div className="container-site flex flex-col gap-10">
          <SectionHeading
            align="center"
            className="mx-auto"
            eyebrow="Quick and quality solution"
            title="Four easy steps to a cleaner plant"
          />
          <ProcessSteps />
        </div>
      </section>

      <section className="container-site flex flex-col gap-12 py-16 sm:py-24">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <SectionHeading
            eyebrow="Why choose us"
            title="Reasonable rates, trusted quality, delivered when promised"
            description={`${siteConfig.name} has been designing and manufacturing water-based solar panel cleaning products in Rajkot since ${siteConfig.foundingYear}.`}
          />
          <ul className="grid gap-5 sm:grid-cols-2">
            {whyChooseUs.map((point, index) => (
              <Reveal as="li" key={point.title} delay={index * 60} className="flex gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <point.icon className="size-5" aria-hidden />
                </span>
                <div>
                  <h3 className="font-sans text-base font-semibold">{point.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{point.text}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
        <StatsBand />
      </section>

      {gallery.length ? (
        <section className="bg-muted py-16 sm:py-24">
          <div className="container-site flex flex-col gap-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionHeading eyebrow="Our latest installations" title="Working on real rooftops, every day" />
              <Reveal>
                <CtaLink href="/gallery" variant="outline">
                  Open the gallery
                  <ArrowRightIcon />
                </CtaLink>
              </Reveal>
            </div>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:grid-rows-2">
              {gallery.slice(0, 5).map((item, index) => (
                <Reveal
                  key={item.id}
                  delay={index * 60}
                  className={`group relative aspect-square overflow-hidden rounded-xl bg-secondary ${index === 0 ? "col-span-2 md:row-span-2" : ""}`}
                >
                  <Image
                    src={item.image.url}
                    alt={item.image.alt}
                    fill
                    sizes={index === 0 ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 50vw"}
                    className="zoom-on-hover object-cover"
                  />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="container-site grid gap-5 py-16 sm:py-24 lg:grid-cols-2">
        <Reveal className="relative isolate flex flex-col justify-between gap-6 overflow-hidden rounded-2xl bg-ink p-7 text-on-ink sm:p-9">
          <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(30rem_18rem_at_100%_0%,rgb(74_171_61/0.25),transparent_70%)]" />
          <div className="flex flex-col gap-3">
            <p className="flex w-fit items-center gap-2 bg-brand px-2.5 py-1 text-xs font-semibold text-ink">
              <RadioTowerIcon className="size-3.5" aria-hidden />
              Coming soon
            </p>
            <h2 className="text-2xl leading-tight font-semibold sm:text-3xl">
              A solar panel cleaning robot, driven by remote
            </h2>
            <p className="leading-relaxed text-on-ink-muted">
              We are building a remote-controlled robot that crosses the panels for you, so nobody has to walk the array.
            </p>
          </div>
          <figure>
            <div className="group overflow-hidden rounded-xl">
              <Image
                src={robotImages[0].src}
                alt={robotImages[0].alt}
                width={robotImages[0].width}
                height={robotImages[0].height}
                sizes="(min-width: 1024px) 45vw, 92vw"
                className="zoom-on-hover aspect-[16/10] w-full object-cover"
              />
            </div>
            <figcaption className="mt-2 text-xs text-on-ink-muted">Representative image. The final design may differ.</figcaption>
          </figure>
          <CtaLink href="/solar-panel-cleaning-robot" variant="brand" className="w-fit">
            Follow the robot
            <ArrowRightIcon />
          </CtaLink>
        </Reveal>

        <Reveal delay={80} className="flex flex-col justify-between gap-6 rounded-2xl bg-accent p-7 sm:p-9">
          <div className="flex flex-col gap-3">
            <p className="text-sm font-semibold text-accent-foreground">Our cleaning service</p>
            <h2 className="text-2xl leading-tight font-semibold sm:text-3xl">
              Rather have someone clean them for you?
            </h2>
            <p className="leading-relaxed text-muted-foreground">
              Our team provides professional manual panel cleaning across Gujarat, with one-time visits and plans through the year.
            </p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {cleaningServices.map((service) => (
              <li key={service.title} className="rounded-xl bg-white p-4">
                <h3 className="font-sans text-sm font-semibold">{service.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{service.text}</p>
              </li>
            ))}
          </ul>
          <CtaAnchor href={siteConfig.servicesUrl} variant="ink" className="w-fit">
            Visit solarcleaning.in
            <ArrowUpRightIcon />
          </CtaAnchor>
        </Reveal>
      </section>

      <section className="bg-muted py-16 sm:py-24">
        <div className="container-site flex flex-col gap-10">
          <SectionHeading eyebrow="Testimonials" title="What our customers say" />
          <ul className="grid gap-4 md:grid-cols-2">
            {testimonials.map((testimonial, index) => (
              <Reveal as="li" key={testimonial.name} delay={index * 60} className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6">
                <QuoteIcon className="size-6 text-brand" aria-hidden />
                <blockquote className="flex-1 leading-relaxed">{testimonial.quote}</blockquote>
                <p className="text-sm font-semibold">{testimonial.name}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-site grid gap-10 py-16 sm:py-24 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <div className="flex flex-col items-start gap-6">
          <SectionHeading eyebrow="FAQ" title="Questions we hear most" />
          <Reveal>
            <CtaLink href="/faq" variant="outline">
              All questions
              <ArrowRightIcon />
            </CtaLink>
          </Reveal>
        </div>
        <FaqList items={faqs.slice(0, 3)} />
      </section>

      {posts.data.length ? (
        <section className="bg-muted py-16 sm:py-24">
          <div className="container-site flex flex-col gap-10">
            <SectionHeading eyebrow="From the blog" title="Guides for getting more from your panels" />
            <ul className="grid gap-5 md:grid-cols-3">
              {posts.data.map((post, index) => (
                <Reveal as="li" key={post.id} delay={index * 70} className="group relative overflow-hidden rounded-xl border border-border bg-card">
                  {post.cover ? (
                    <Image
                      src={post.cover.url}
                      alt={post.cover.alt}
                      width={post.cover.width}
                      height={post.cover.height}
                      sizes="(min-width: 768px) 31vw, 100vw"
                      className="zoom-on-hover aspect-video w-full object-cover"
                    />
                  ) : null}
                  <div className="flex flex-col gap-2 p-5">
                    {post.publishedAt ? <p className="text-xs text-muted-foreground">{formatDate(post.publishedAt)}</p> : null}
                    <h3 className="font-sans text-base leading-snug font-semibold">
                      <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0 hover:text-primary">
                        {post.title}
                      </Link>
                    </h3>
                    <p className="line-clamp-2 text-sm text-muted-foreground">{post.excerpt}</p>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <CtaBand />
    </>
  );
}
