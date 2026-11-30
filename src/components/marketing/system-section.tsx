import Link from "next/link";
import { ArrowUpRightIcon } from "lucide-react";

import { Reveal } from "@/components/motion/reveal";
import { systemParts } from "@/config/content";

import { DotRow, SquarePair, Starburst } from "./motifs";
import { SectionHeading } from "./section-heading";

/** An automatic line in the order water travels through it, with water moving along it. */
export function SystemSection() {
  return (
    <section className="relative isolate overflow-hidden bg-ink py-16 sm:py-24">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(50rem_26rem_at_90%_0%,rgb(74_171_61/0.2),transparent_70%)]"
      />
      <Starburst className="absolute top-8 right-10 hidden size-28 text-on-ink/15 lg:block" />
      <SquarePair className="absolute bottom-8 left-8 hidden size-10 text-on-ink/40 lg:block" />
      <DotRow vertical className="absolute top-10 left-8 hidden text-on-ink/50 lg:inline-flex" />

      <div className="container-site flex flex-col gap-12">
        <SectionHeading
          tone="dark"
          eyebrow="How it works"
          title={
            <>
              One line from your water tank to <span className="text-brand">every panel</span>
            </>
          }
          description="An automatic cleaning system is simple: filtered water, a timer to start it, a pipe along each row, and a nozzle on the panels. We make and supply every part of it."
        />

        <ol className="relative grid gap-4 lg:grid-cols-5">
          {/* The pipe, running behind the numbered joints on wide screens. */}
          <div aria-hidden className="absolute inset-x-[10%] top-7 hidden h-1 overflow-hidden rounded-full bg-on-ink/15 lg:block">
            <div className="pipe-flow size-full" />
          </div>

          {systemParts.map((part, index) => (
            <Reveal as="li" key={part.title} delay={index * 90} className="group relative flex flex-col items-start gap-4 lg:items-center lg:text-center">
              <span className="relative z-10 flex size-14 items-center justify-center rounded-full border-2 border-brand bg-ink text-brand transition-colors duration-base group-hover:bg-brand group-hover:text-ink">
                <part.icon className="size-6" aria-hidden />
              </span>
              <div className="flex flex-col gap-1.5">
                <h3 className="font-sans text-base font-semibold text-on-ink">
                  <Link href={part.href} className="inline-flex items-center gap-1 transition-colors hover:text-brand">
                    {part.title}
                    <ArrowUpRightIcon className="size-3.5 opacity-60" aria-hidden />
                  </Link>
                </h3>
                <p className="text-sm leading-relaxed text-on-ink-muted">{part.text}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
