import Image from "next/image";
import { ArrowRightIcon, TimerIcon } from "lucide-react";
import type { CSSProperties } from "react";

import { Reveal } from "@/components/motion/reveal";
import { GENERAL_ENQUIRY_MESSAGE, whatsappUrl } from "@/features/enquiry/whatsapp";

import { WhatsappIcon } from "./brand-icons";
import { CtaAnchor, CtaLink } from "./cta-link";
import { DotRow, NotchFrame, SquarePair, Starburst } from "./motifs";

/**
 * Follows the fan of water in the photo, up and to the right of the nozzle.
 * Fixed rather than random, so the server and browser render the same markup.
 */
const SPRAY = [
  { dx: 70, dy: -120, size: 5, time: 2.1, delay: 0 },
  { dx: 140, dy: -110, size: 4, time: 2.4, delay: 0.3 },
  { dx: 24, dy: -150, size: 6, time: 1.9, delay: 0.5 },
  { dx: 190, dy: -96, size: 3, time: 2.6, delay: 0.7 },
  { dx: -30, dy: -96, size: 4, time: 1.8, delay: 0.9 },
  { dx: 110, dy: -165, size: 5, time: 2.3, delay: 1.1 },
  { dx: 165, dy: -70, size: 3, time: 2, delay: 1.3 },
  { dx: 215, dy: -130, size: 4, time: 2.7, delay: 1.5 },
  { dx: 50, dy: -175, size: 3, time: 2.2, delay: 1.7 },
  { dx: 95, dy: -80, size: 6, time: 2.5, delay: 1.9 },
];

const HIGHLIGHTS = [
  { value: "1K+", label: "Happy clients" },
  { value: "5K+", label: "Works completed" },
  { value: "2020", label: "Established" },
];

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-white">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(44rem_30rem_at_8%_0%,rgb(74_171_61/0.11),transparent_70%),radial-gradient(34rem_24rem_at_46%_100%,rgb(242_138_30/0.08),transparent_70%)]"
      />

      <div className="container-site grid items-center gap-10 pt-10 pb-20 sm:pt-14 sm:pb-16 lg:grid-cols-[1fr_1.05fr] lg:gap-14 lg:pb-20">
        <div className="flex flex-col items-start gap-5">
          <Reveal immediate shift={10} className="flex items-center gap-3">
            <DotRow className="text-sun" />
            <span className="label-block text-sm">Manufacturer &amp; Supplier</span>
          </Reveal>

          <Reveal
            immediate
            delay={60}
            as="h1"
            className="text-[2.35rem] leading-[1.1] font-bold tracking-tight sm:text-5xl xl:text-[3.25rem]"
          >
            Automatic solar panel cleaning systems,{" "}
            <span className="text-primary">direct from the manufacturer</span>
          </Reveal>

          <Reveal
            immediate
            delay={120}
            as="p"
            className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg"
          >
            Sprinklers, nozzles, clamps and timers that wash the dust off your panels on schedule,
            so your plant keeps generating what you paid for. Made in Rajkot, Gujarat, and supplied
            across India.
          </Reveal>

          <Reveal immediate delay={180} className="flex flex-wrap gap-3">
            <CtaLink href="/products" size="lg">
              Explore products
              <ArrowRightIcon />
            </CtaLink>
            <CtaAnchor
              href={whatsappUrl(GENERAL_ENQUIRY_MESSAGE)}
              target="_blank"
              rel="noopener"
              variant="outline"
              size="lg"
            >
              <WhatsappIcon className="text-whatsapp-strong" />
              Enquire on WhatsApp
            </CtaAnchor>
          </Reveal>

          <Reveal immediate delay={240} as="dl" className="mt-3 flex flex-wrap gap-x-9 gap-y-3 border-t border-border pt-5">
            {HIGHLIGHTS.map((item) => (
              <div key={item.label} className="flex flex-col-reverse">
                <dt className="text-sm text-muted-foreground">{item.label}</dt>
                <dd className="font-display text-2xl font-semibold">{item.value}</dd>
              </div>
            ))}
          </Reveal>
        </div>

        {/* Padded by the outline's offset, so the outline ends on the header's right edge. */}
        <Reveal immediate delay={100} shift={0} scale={0.98} className="relative px-2.5 sm:px-3">
          <Starburst className="absolute -top-3 left-1 hidden size-20 text-foreground/15 lg:block" />
          <SquarePair className="absolute -top-5 right-10 z-10 size-10 text-sun" />
          <NotchFrame className="aspect-[6/5] w-full">
            <Image
              src="/images/solar-panel-nozzle-spraying-water.webp"
              alt="Madhav nozzle spraying water across a rooftop solar panel"
              width={1164}
              height={970}
              preload
              sizes="(min-width: 1280px) 600px, (min-width: 1024px) 50vw, 100vw"
              className="size-full object-cover"
            />
            <div aria-hidden className="absolute top-[66%] left-[37.5%]">
              {SPRAY.map((drop) => (
                <span
                  key={`${drop.dx}-${drop.delay}`}
                  className="spray-drop"
                  style={
                    {
                      "--dx": `${drop.dx}px`,
                      "--dy": `${drop.dy}px`,
                      "--size": `${drop.size}px`,
                      "--time": `${drop.time}s`,
                      "--delay": `${drop.delay}s`,
                    } as CSSProperties
                  }
                />
              ))}
            </div>
          </NotchFrame>

          {/* Hangs lower on phones, where the photo is too small to spare the nozzle and logo. */}
          <div className="absolute -bottom-11 left-0 flex items-center gap-3 rounded-lg border border-border bg-white py-2.5 pr-5 pl-2.5 shadow-lg sm:-bottom-6">
            <span className="grid size-10 place-items-center rounded-md bg-primary/10 text-primary">
              <TimerIcon className="size-5" />
            </span>
            <span className="flex flex-col">
              <span className="font-display text-sm font-semibold">Automatic wash</span>
              <span className="text-xs text-muted-foreground">Runs on a set timer</span>
            </span>
          </div>

          {/* Lazy, so phones, which never show it, don't download it. */}
          <div className="absolute right-0 -bottom-6 hidden w-[26%] border-4 border-white shadow-xl sm:block">
            <Image
              src="/images/solar-panel-nozzle-clamp.webp"
              alt="Blue Madhav nozzle on a clamp stamped MADHAV, fixed to a solar panel frame"
              width={480}
              height={480}
              sizes="190px"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
