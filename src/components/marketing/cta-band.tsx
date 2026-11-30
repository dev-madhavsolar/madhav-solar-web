import { PhoneIcon } from "lucide-react";

import { Reveal } from "@/components/motion/reveal";
import { siteConfig } from "@/config/site";
import { GENERAL_ENQUIRY_MESSAGE, whatsappUrl } from "@/features/enquiry/whatsapp";

import { WhatsappIcon } from "./brand-icons";
import { CtaAnchor } from "./cta-link";
import { DotRow, SquarePair, Starburst } from "./motifs";

export function CtaBand({
  title = "Feel free to contact us",
  text = "Tell us about your plant and we will recommend the right nozzles, clamps and controls for it. Consultation is free.",
}: {
  title?: string;
  text?: string;
}) {
  const phone = siteConfig.phones[0];

  return (
    <section className="container-site py-14 sm:py-20">
      <Reveal className="relative isolate overflow-hidden rounded-2xl bg-ink px-6 py-12 text-on-ink sm:px-12 sm:py-14">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[radial-gradient(40rem_20rem_at_100%_0%,rgb(74_171_61/0.3),transparent_70%),radial-gradient(30rem_18rem_at_0%_100%,rgb(242_138_30/0.18),transparent_70%)]"
        />
        <Starburst className="absolute -top-6 right-6 hidden size-32 text-on-ink/20 sm:block" />
        <SquarePair className="absolute right-6 bottom-6 hidden size-10 text-brand/70 md:block" />
        <div className="flex max-w-2xl flex-col gap-4">
          <DotRow className="text-brand" />
          <h2 className="text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">{title}</h2>
          <p className="leading-relaxed text-on-ink-muted sm:text-lg">{text}</p>
          <div className="mt-2 flex flex-wrap gap-3">
            <CtaAnchor href={whatsappUrl(GENERAL_ENQUIRY_MESSAGE)} target="_blank" rel="noopener" variant="brand" size="lg">
              <WhatsappIcon />
              Chat on WhatsApp
            </CtaAnchor>
            <CtaAnchor href={`tel:${phone.tel}`} variant="onInk" size="lg">
              <PhoneIcon />
              {phone.display}
            </CtaAnchor>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
