import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRightIcon } from "lucide-react";

import { JsonLd } from "@/components/common/json-ld";
import { CtaBand } from "@/components/marketing/cta-band";
import { CtaLink } from "@/components/marketing/cta-link";
import { NotchFrame } from "@/components/marketing/motifs";
import { PageBanner } from "@/components/marketing/page-banner";
import { ProcessSteps } from "@/components/marketing/process-steps";
import { SectionHeading } from "@/components/marketing/section-heading";
import { StatsBand } from "@/components/marketing/stats-band";
import { Reveal } from "@/components/motion/reveal";
import { coreValues } from "@/config/content";
import { siteConfig } from "@/config/site";
import { aboutPageSchema, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "About Us: Solar Cleaning Manufacturer, Rajkot",
  description:
    "Established in Rajkot, Gujarat in 2020, Madhav Solar & Irrigation is a leading manufacturer and supplier of solar panel cleaning sprinklers, nozzles, clamps and timer controllers.",
  path: "/about-us",
  imageEyebrow: "About us",
});

const RANGES = [
  { label: "Solar panel cleaning sprinklers", href: "/products/category/solar-panel-cleaning-sprinkler-180-degree-1" },
  { label: "Solar panel cleaning nozzles", href: "/products/category/solar-panel-cleaning-spray-nozzle-adjustable-1" },
  { label: "Solar panel cleaning clamps", href: "/products/category/solar-panel-cleaning-hanger-clamp-gi-1" },
  { label: "Automatic timer controllers", href: "/products/category/automatic-timer-controller-1" },
];

export default function AboutPage() {
  return (
    <>
      <PageBanner
        crumbs={[{ name: "About Us", path: "/about-us" }]}
        title={
          <>
            <span className="text-outline">About</span>{" "}
            <span className="text-brand">Madhav</span> Solar &amp; Irrigation
          </>
        }
        description="Excellence in water-based solar panel cleaning systems."
        image={{ src: "/images/banner-about.webp", width: 930, height: 640, treatment: "framed" }}
        imageAlt="Water-fed brush cleaning a solar panel"
      />

      <section className="container-site grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-2 lg:gap-20">
        <div className="flex flex-col gap-6">
          <SectionHeading eyebrow="Who we are" title="Our mission is to make solar energy accessible" />
          <Reveal className="flex flex-col gap-4 leading-relaxed text-muted-foreground">
            <p>
              Established in {siteConfig.foundingYear} in {siteConfig.address.city} (
              {siteConfig.address.region}, {siteConfig.address.countryName}), {siteConfig.name} is a
              leading manufacturer and supplier of a wide range of solar panel cleaning sprinklers,
              nozzles, clamps and automatic timer controllers.
            </p>
            <p>
              We have developed many products for water-based solar panel cleaning systems, built
              around what installers and plant owners actually need. In our irrigation range we also
              supply landscape and garden irrigation systems.
            </p>
            <p>
              We offer these products at reasonable rates with trusted quality, and deliver them
              within the promised time frame.
            </p>
          </Reveal>
          <Reveal as="ul" className="flex flex-col gap-2">
            {RANGES.map((range) => (
              <li key={range.href}>
                <Link href={range.href} className="group inline-flex items-center gap-2 font-medium transition-colors hover:text-primary">
                  <ArrowRightIcon className="size-4 text-brand transition-transform duration-base group-hover:translate-x-1" aria-hidden />
                  {range.label}
                </Link>
              </li>
            ))}
          </Reveal>
        </div>
        <Reveal shift={0} scale={0.97}>
          <NotchFrame className="aspect-[4/3]">
            <Image
              src="/images/system-spraying.webp"
              alt="Madhav automatic sprinklers washing a rooftop solar plant"
              width={1147}
              height={860}
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="size-full object-cover"
            />
          </NotchFrame>
        </Reveal>
      </section>

      <section className="container-site pb-16 sm:pb-24">
        <StatsBand />
      </section>

      <section className="bg-muted py-16 sm:py-24">
        <div className="container-site flex flex-col gap-10">
          <SectionHeading eyebrow="Core values" title="What we hold ourselves to" />
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {coreValues.map((value, index) => (
              <Reveal as="li" key={value.title} delay={index * 70} className="flex flex-col gap-3 rounded-xl border border-border bg-card p-6">
                <span className="flex size-11 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <value.icon className="size-5" aria-hidden />
                </span>
                <h3 className="font-sans text-base font-semibold">{value.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{value.text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-site flex flex-col gap-10 py-16 sm:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading eyebrow="How we work" title="Four easy steps, from survey to support" />
          <Reveal>
            <CtaLink href="/products" variant="outline">
              Explore products
              <ArrowRightIcon />
            </CtaLink>
          </Reveal>
        </div>
        <ProcessSteps />
      </section>

      <CtaBand />

      <JsonLd schema={aboutPageSchema()} />
    </>
  );
}
