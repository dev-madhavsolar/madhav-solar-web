import type { Metadata } from "next";

import { JsonLd } from "@/components/common/json-ld";
import { CtaBand } from "@/components/marketing/cta-band";
import { FaqList } from "@/components/marketing/faq-list";
import { PageBanner } from "@/components/marketing/page-banner";
import { faqs } from "@/config/content";
import { faqSchema, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Solar Panel Cleaning System FAQ",
  description:
    "How often should solar panels be cleaned? Do sprinklers give a 100% clean? What maintenance do they need? Answers to common solar panel cleaning questions.",
  path: "/faq",
  imageEyebrow: "FAQ",
});

export default function FaqPage() {
  return (
    <>
      <PageBanner
        crumbs={[{ name: "FAQ", path: "/faq" }]}
        title={
          <>
            Have any <span className="text-outline">question?</span>
          </>
        }
        description="Straight answers about solar panel sprinklers, cleaning schedules and maintenance."
        image={{ src: "/images/banner-faq.webp", width: 880, height: 490 }}
      />

      <section className="container-site max-w-4xl py-14 sm:py-20">
        <h2 className="sr-only">Frequently asked questions</h2>
        <FaqList items={faqs} />
      </section>

      <CtaBand title="Still have a question?" text="Message us on WhatsApp or call, and we will be glad to help." />

      <JsonLd schema={faqSchema(faqs)} />
    </>
  );
}
