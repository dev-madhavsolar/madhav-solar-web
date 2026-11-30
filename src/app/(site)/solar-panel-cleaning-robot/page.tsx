import Image from "next/image";
import type { Metadata } from "next";
import {
  ArrowUpRightIcon,
  BellRingIcon,
  CalendarSyncIcon,
  GaugeIcon,
  HardHatIcon,
  RadioTowerIcon,
} from "lucide-react";

import { JsonLd } from "@/components/common/json-ld";
import { WhatsappIcon } from "@/components/marketing/brand-icons";
import { Breadcrumbs } from "@/components/marketing/breadcrumbs";
import { CtaAnchor } from "@/components/marketing/cta-link";
import { DotRow, NotchFrame, SquarePair, Starburst } from "@/components/marketing/motifs";
import { RobotIllustration } from "@/components/marketing/robot-illustration";
import { SectionHeading } from "@/components/marketing/section-heading";
import { Reveal } from "@/components/motion/reveal";
import { robotFaqs, robotFacts, robotImages } from "@/config/robot";
import { ROBOT_INTEREST_MESSAGE, whatsappUrl } from "@/features/enquiry/whatsapp";
import { faqSchema, pageMetadata } from "@/lib/seo";
import { FaqList } from "@/components/marketing/faq-list";

export const metadata: Metadata = pageMetadata({
  title: "Solar Panel Cleaning Robot – Coming Soon",
  description:
    "Madhav Solar is building a remote-controlled solar panel cleaning robot. Learn why robotic cleaning matters, and register your interest for the launch.",
  path: "/solar-panel-cleaning-robot",
  imageEyebrow: "Coming soon",
  keywords: ["solar panel cleaning robot", "remote controlled solar cleaning robot", "robotic solar panel cleaning India"],
});

/** The robot is still in development, so its photos must not read as the final product. */
const REPRESENTATIVE_NOTE = "Representative image. The final design may differ.";

const WHY_ROBOT = [
  {
    icon: HardHatIcon,
    title: "Nobody on the panels",
    text: "The operator stays at a safe distance with the remote, instead of walking wet, sloping modules at height.",
  },
  {
    icon: RadioTowerIcon,
    title: "Driven by remote",
    text: "Steer it along the row from where you stand and see the result as it goes.",
  },
  {
    icon: CalendarSyncIcon,
    title: "Clean when you need to",
    text: "No waiting for a crew. Run it after a dust storm or ahead of a high-generation season.",
  },
  {
    icon: GaugeIcon,
    title: "Consistent every pass",
    text: "The same brush contact, row after row, however long the array.",
  },
];

export default function RobotPage() {
  const interestUrl = whatsappUrl(ROBOT_INTEREST_MESSAGE);

  return (
    <>
      <section className="relative isolate overflow-hidden bg-ink text-on-ink">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[radial-gradient(60rem_30rem_at_85%_-10%,rgb(74_171_61/0.25),transparent_70%),radial-gradient(40rem_24rem_at_0%_110%,rgb(242_138_30/0.15),transparent_70%)]"
        />
        <DotRow className="absolute top-6 left-4 text-on-ink/70 sm:left-8" />
        <SquarePair className="absolute bottom-6 left-4 hidden size-10 text-on-ink/60 sm:left-8 lg:block" />
        <Starburst className="absolute -bottom-6 left-1/2 hidden size-28 text-on-ink/25 lg:block" />

        <div className="container-site grid items-center gap-10 pt-14 pb-14 lg:grid-cols-[1fr_1.15fr] lg:py-20">
          <div className="flex flex-col items-start gap-5">
            <Reveal immediate shift={10}>
              <Breadcrumbs tone="dark" crumbs={[{ name: "Robot", path: "/solar-panel-cleaning-robot" }]} />
            </Reveal>
            <Reveal immediate delay={40}>
              <span className="label-block text-sm">Coming soon</span>
            </Reveal>
            <Reveal immediate delay={80} as="h1" className="text-4xl leading-[1.08] font-bold tracking-tight sm:text-5xl lg:text-[3.5rem]">
              Solar panel cleaning <span className="text-outline">robot</span>, driven by remote
            </Reveal>
            <Reveal immediate delay={130} as="p" className="max-w-xl text-lg leading-relaxed text-on-ink-muted">
              We are building a remote-controlled robot that crosses the panels and cleans as it goes,
              so nobody has to walk the array. It is in development now.
            </Reveal>
            <Reveal immediate delay={180}>
              <CtaAnchor href={interestUrl} target="_blank" rel="noopener" variant="brand" size="lg">
                <BellRingIcon />
                Tell me when it launches
              </CtaAnchor>
            </Reveal>
          </div>

          <Reveal immediate delay={100} shift={0} scale={0.98} as="figure">
            <NotchFrame className="aspect-[1600/1087]">
              <Image
                src={robotImages[0].src}
                alt={robotImages[0].alt}
                width={robotImages[0].width}
                height={robotImages[0].height}
                preload
                sizes="(min-width: 1024px) 52vw, 100vw"
                className="size-full object-cover"
              />
            </NotchFrame>
            <figcaption className="mt-5 text-sm text-on-ink-muted">{REPRESENTATIVE_NOTE}</figcaption>
          </Reveal>
        </div>
      </section>

      <section className="container-site grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-2 lg:gap-16">
        <div className="flex flex-col gap-6">
          <SectionHeading
            eyebrow="How it moves"
            title="It crosses the panels, and the clean surface follows behind it"
            description="A tracked body drives along the row while a wide rotating brush sweeps the dust off the glass. The operator stays off the array and steers it by remote."
          />
          <Reveal shift={0} scale={0.98} className="rounded-2xl bg-muted p-4 sm:p-5">
            <RobotIllustration className="h-auto w-full" />
            <p className="mt-2 text-center text-sm text-muted-foreground">Illustration of one cleaning pass</p>
          </Reveal>
        </div>
        {robotImages.slice(1).map((image) => (
          <Reveal key={image.src} as="figure" shift={0} scale={0.98}>
            <NotchFrame className="aspect-[1100/938]">
              <Image
                src={image.src}
                alt={image.alt}
                width={image.width}
                height={image.height}
                sizes="(min-width: 1024px) 45vw, 92vw"
                className="size-full object-cover"
              />
            </NotchFrame>
            <figcaption className="mt-5 text-sm text-muted-foreground">{REPRESENTATIVE_NOTE}</figcaption>
          </Reveal>
        ))}
      </section>

      <section className="container-site flex flex-col gap-10 pb-16 sm:pb-24">
        <SectionHeading eyebrow="Why we are building it" title="What a robot changes on the roof" />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_ROBOT.map((point, index) => (
            <Reveal as="li" key={point.title} delay={index * 70} className="flex flex-col gap-3 rounded-xl border border-border bg-card p-6">
              <span className="flex size-11 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <point.icon className="size-5" aria-hidden />
              </span>
              <h3 className="font-sans text-base font-semibold">{point.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{point.text}</p>
            </Reveal>
          ))}
        </ul>
      </section>

      <section className="bg-muted py-16 sm:py-24">
        <div className="container-site flex flex-col gap-10">
          <SectionHeading
            eyebrow="Did you know"
            title="Facts about soiling and robotic cleaning"
            description="Independent research and industry reporting on why this matters. These are general findings, not figures for our robot, which we will publish once testing is complete."
          />
          <ul className="grid gap-5 md:grid-cols-2">
            {robotFacts.map((fact, index) => (
              <Reveal as="li" key={fact.figure} delay={index * 70} className="flex flex-col gap-3 rounded-xl border border-border bg-card p-6 sm:p-7">
                <p className="font-display text-3xl font-bold text-primary sm:text-4xl">{fact.figure}</p>
                <p className="flex-1 leading-relaxed">{fact.text}</p>
                <p className="text-sm text-muted-foreground">
                  Source:{" "}
                  <a
                    href={fact.source.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 font-medium text-primary underline-offset-2 hover:underline"
                  >
                    {fact.source.label}
                    <ArrowUpRightIcon className="size-3.5" aria-hidden />
                  </a>
                </p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-site grid gap-10 py-16 sm:py-24 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <SectionHeading eyebrow="Questions" title="About the robot" />
        <FaqList items={robotFaqs} />
      </section>

      <section className="container-site pb-16 sm:pb-24">
        <Reveal className="relative isolate overflow-hidden rounded-2xl bg-ink px-6 py-12 text-on-ink sm:px-12">
          <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(40rem_20rem_at_100%_0%,rgb(74_171_61/0.3),transparent_70%)]" />
          <div className="flex max-w-2xl flex-col gap-4">
            <h2 className="text-3xl leading-tight font-semibold tracking-tight">Be first to hear when it launches</h2>
            <p className="leading-relaxed text-on-ink-muted">
              Message us on WhatsApp and we will let you know as soon as the robot is ready. Tell us about your plant too, and we can plan around it.
            </p>
            <CtaAnchor href={interestUrl} target="_blank" rel="noopener" variant="brand" size="lg" className="w-fit">
              <WhatsappIcon />
              Register your interest
            </CtaAnchor>
          </div>
        </Reveal>
      </section>

      <JsonLd schema={faqSchema(robotFaqs)} />
    </>
  );
}
