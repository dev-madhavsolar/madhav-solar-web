import Image from "next/image";
import type { ReactNode } from "react";

import { Reveal } from "@/components/motion/reveal";

import { Breadcrumbs, type Crumb } from "./breadcrumbs";
import { DotRow, NotchFrame, SquarePair, Starburst } from "./motifs";

/**
 * The dark band at the top of an inner page, modelled on the company's banners, with
 * the heading as real text rather than baked into the picture. The picture is
 * decorative here: its alt is left empty on purpose when the heading says the same.
 */
export function PageBanner({
  title,
  description,
  crumbs,
  image,
  imageAlt = "",
  children,
}: {
  title: ReactNode;
  description?: ReactNode;
  crumbs: Crumb[];
  image?: {
    src: string;
    width: number;
    height: number;
    /**
     * "photo" is cut with the stepped frame. "illustration" fades into the band, because
     * its own dark background isn't quite the band's. "framed" has its frame drawn in.
     */
    treatment?: "photo" | "illustration" | "framed";
  };
  imageAlt?: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-ink text-on-ink">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(60rem_30rem_at_85%_-10%,rgb(74_171_61/0.22),transparent_70%),radial-gradient(40rem_24rem_at_0%_110%,rgb(242_138_30/0.13),transparent_70%)]"
      />
      <DotRow className="absolute top-6 left-4 text-on-ink/70 sm:left-8" />
      <SquarePair className="absolute bottom-6 left-4 hidden size-10 text-on-ink/60 sm:left-8 lg:block" />
      <Starburst className="absolute -bottom-6 left-1/2 hidden size-28 text-on-ink/25 lg:block" />

      <div className="container-site grid items-center gap-8 pt-14 pb-12 sm:pt-16 lg:grid-cols-[1.05fr_1fr] lg:gap-12 lg:py-14">
        <div className="flex flex-col gap-4">
          <Reveal immediate shift={10}>
            <Breadcrumbs crumbs={crumbs} tone="dark" />
          </Reveal>
          <Reveal immediate delay={60} as="h1" className="text-4xl leading-[1.1] font-semibold tracking-tight sm:text-5xl lg:text-[3.4rem]">
            {title}
          </Reveal>
          {description ? (
            <Reveal immediate delay={120} as="p" className="max-w-xl text-base leading-relaxed text-on-ink-muted sm:text-lg">
              {description}
            </Reveal>
          ) : null}
          {children ? (
            <Reveal immediate delay={180} className="mt-2">
              {children}
            </Reveal>
          ) : null}
        </div>

        {image ? (
          <Reveal immediate delay={100} shift={0} scale={0.97} className="relative hidden lg:block">
            {image.treatment === "photo" ? (
              <NotchFrame className="aspect-[16/10]">
                <Image
                  src={image.src}
                  alt={imageAlt}
                  width={image.width}
                  height={image.height}
                  fetchPriority="high"
                  sizes="(min-width: 1280px) 600px, 48vw"
                  className="size-full object-cover"
                />
              </NotchFrame>
            ) : (
              <Image
                src={image.src}
                alt={imageAlt}
                width={image.width}
                height={image.height}
                fetchPriority="high"
                sizes="(min-width: 1280px) 600px, 48vw"
                className={
                  image.treatment === "framed"
                    ? "h-auto w-full"
                    : "h-auto w-full [mask-composite:intersect] [mask-image:linear-gradient(to_right,transparent,#000_14%,#000_90%,transparent),linear-gradient(to_bottom,transparent,#000_8%,#000_94%,transparent)]"
                }
              />
            )}
          </Reveal>
        ) : null}
      </div>
    </section>
  );
}
