import type { Metadata } from "next";
import { MailIcon, MapPinIcon, PhoneIcon } from "lucide-react";

import { JsonLd } from "@/components/common/json-ld";
import { WhatsappIcon } from "@/components/marketing/brand-icons";
import { PageBanner } from "@/components/marketing/page-banner";
import { SectionHeading } from "@/components/marketing/section-heading";
import { Reveal } from "@/components/motion/reveal";
import { fullAddress, siteConfig } from "@/config/site";
import { ContactForm } from "@/features/contact/contact-form";
import { GENERAL_ENQUIRY_MESSAGE, whatsappUrl } from "@/features/enquiry/whatsapp";
import { contactPageSchema, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Contact Us: Rajkot, Gujarat",
  description: `Call, WhatsApp or visit ${siteConfig.name} in Rajkot, Gujarat for solar panel cleaning systems, nozzles, clamps and timers. Free consultancy for your plant.`,
  path: "/contact-us",
  imageEyebrow: "Contact us",
});

export default function ContactPage() {
  const whatsappDisplay = `+${siteConfig.whatsappNumber.slice(0, 2)} ${siteConfig.whatsappNumber.slice(2, 7)} ${siteConfig.whatsappNumber.slice(7)}`;

  const channels = [
    {
      icon: WhatsappIcon,
      title: "WhatsApp",
      lines: [{ text: whatsappDisplay, href: whatsappUrl(GENERAL_ENQUIRY_MESSAGE), external: true }],
    },
    {
      icon: PhoneIcon,
      title: "Call us",
      lines: siteConfig.phones.map((phone) => ({ text: phone.display, href: `tel:${phone.tel}`, external: false })),
    },
    {
      icon: MailIcon,
      title: "Email",
      lines: [{ text: siteConfig.email, href: `mailto:${siteConfig.email}`, external: false }],
    },
    {
      icon: MapPinIcon,
      title: "Visit us",
      lines: [{ text: fullAddress, href: siteConfig.mapUrl, external: true }],
    },
  ];

  return (
    <>
      <PageBanner
        crumbs={[{ name: "Contact Us", path: "/contact-us" }]}
        title={
          <>
            Can we help <span className="text-outline">you?</span>
          </>
        }
        description="Questions about a product, a quote for your plant or free advice on what you need. We are one message away."
        image={{ src: "/images/banner-contact.webp", width: 960, height: 575 }}
      />

      <section className="container-site grid gap-12 py-14 sm:py-20 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <div className="flex flex-col gap-6">
          <SectionHeading eyebrow="Get in touch" title="Talk to our team" />
          <ul className="grid gap-3">
            {channels.map((channel, index) => (
              <Reveal as="li" key={channel.title} delay={index * 60} className="flex gap-4 rounded-xl border border-border bg-card p-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <channel.icon className="size-5" aria-hidden />
                </span>
                <div className="min-w-0">
                  <h3 className="font-sans text-sm font-semibold">{channel.title}</h3>
                  {channel.lines.map((line) => (
                    <a
                      key={line.href}
                      href={line.href}
                      {...(line.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="mt-0.5 block text-sm leading-relaxed break-words text-muted-foreground transition-colors hover:text-primary"
                    >
                      {line.text}
                    </a>
                  ))}
                </div>
              </Reveal>
            ))}
          </ul>
        </div>

        <Reveal className="rounded-2xl border border-border bg-muted p-5 sm:p-8">
          <h2 className="mb-1 text-2xl font-semibold">Send us a message</h2>
          <p className="mb-5 text-sm text-muted-foreground">
            We will open WhatsApp with your message written out, ready to send.
          </p>
          <ContactForm />
        </Reveal>
      </section>

      <section className="container-site pb-16 sm:pb-24">
        <h2 className="sr-only">Find us on the map</h2>
        <Reveal shift={0} className="overflow-hidden rounded-2xl border border-border">
          <iframe
            src={siteConfig.mapEmbedUrl}
            title={`Map showing ${siteConfig.name} in ${siteConfig.address.city}`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="block h-96 w-full"
          />
        </Reveal>
      </section>

      <JsonLd schema={contactPageSchema()} />
    </>
  );
}
