import Image from "next/image";

import { Reveal } from "@/components/motion/reveal";
import { benefits } from "@/config/content";

import { NotchFrame } from "./motifs";
import { SectionHeading } from "./section-heading";

const LOSS_SCALE = 30;

const COMPARISON = [
  {
    label: "Panels that are never cleaned",
    figure: "20–30%",
    loss: 30,
    barClass: "bg-sun",
    figureClass: "text-sun-strong",
  },
  {
    label: "With a sprinkler system installed",
    figure: "About 5%",
    loss: 5,
    barClass: "bg-brand",
    figureClass: "text-primary",
  },
];

/** The case for cleaning, in the numbers from the company's own FAQ. */
export function SoilingSection() {
  return (
    <section className="container-site grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-2 lg:gap-20">
      <Reveal shift={0} scale={0.97} className="order-2 lg:order-1">
        <NotchFrame className="aspect-[4/3]">
          <Image
            src="/images/nozzle-frame-spray.webp"
            alt="Sprinkler on a solar panel frame washing dust off the glass with a fan of water"
            width={1024}
            height={1024}
            sizes="(min-width: 1024px) 45vw, 100vw"
            className="size-full object-cover"
          />
        </NotchFrame>
      </Reveal>

      <div className="order-1 flex flex-col gap-8 lg:order-2">
        <SectionHeading
          eyebrow="Why clean at all"
          title="Dust quietly takes a fifth of what your panels should generate"
          description="Dust, bird droppings and hard-water marks block sunlight before it ever reaches the cells. A sprinkler system washes them away on schedule, without anyone climbing onto the roof."
        />

        <Reveal className="flex flex-col gap-5">
          <p className="text-sm font-semibold">Power generation lost per month, on average</p>
          {COMPARISON.map((row) => (
            <div key={row.label} className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-sm text-muted-foreground">{row.label}</p>
                <p className={`font-display text-xl font-semibold ${row.figureClass}`}>{row.figure}</p>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-secondary">
                <div
                  className={`fill-bar h-full rounded-full ${row.barClass}`}
                  style={{ width: `${(row.loss / LOSS_SCALE) * 100}%` }}
                />
              </div>
            </div>
          ))}
          <p className="text-xs text-muted-foreground">
            Typical figures. Results vary with location, dust levels and water quality.
          </p>
        </Reveal>

        <ul className="grid gap-5 border-t border-border pt-6 sm:grid-cols-3">
          {benefits.map((benefit, index) => (
            <Reveal as="li" key={benefit.title} delay={index * 70} className="flex flex-col gap-2">
              <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <benefit.icon className="size-5" aria-hidden />
              </span>
              <h3 className="font-sans text-sm font-semibold">{benefit.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{benefit.text}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
