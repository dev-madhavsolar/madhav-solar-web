import type { Metadata } from "next";
import { ImagesIcon } from "lucide-react";

import { JsonLd } from "@/components/common/json-ld";
import { CtaBand } from "@/components/marketing/cta-band";
import { PageBanner } from "@/components/marketing/page-banner";
import { GalleryGrid } from "@/features/gallery/gallery-grid";
import { getGallery } from "@/lib/api/public";
import { galleryImagesSchema, pageMetadata } from "@/lib/seo";

const DESCRIPTION =
  "Photos of Madhav solar panel cleaning sprinklers, nozzles and clamps installed and working on rooftop and industrial solar plants across India.";

export async function generateMetadata(): Promise<Metadata> {
  const items = await getGallery();
  return pageMetadata({
    title: "Solar Panel Cleaning System Installations Gallery",
    description: DESCRIPTION,
    path: "/gallery",
    imageEyebrow: "Gallery",
    // Nothing to index until the first photo is added.
    noIndex: items.length === 0,
  });
}

export default async function GalleryPage() {
  const items = await getGallery();

  return (
    <>
      <PageBanner
        crumbs={[{ name: "Gallery", path: "/gallery" }]}
        title={
          <>
            Our <span className="text-outline">installations</span>
          </>
        }
        description="Sprinklers, nozzles and clamps at work on real solar plants."
        image={{ src: "/images/system-spraying.webp", width: 1147, height: 860, treatment: "photo" }}
        imageAlt="Automatic sprinklers spraying across a rooftop solar plant"
      />

      <section className="container-site py-12 lg:py-16">
        <h2 className="sr-only">Photos</h2>
        {items.length ? (
          <GalleryGrid items={items} />
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border px-6 py-20 text-center">
            <ImagesIcon className="size-8 text-muted-foreground" aria-hidden />
            <p className="font-semibold">Photos are on their way</p>
          </div>
        )}
      </section>

      <CtaBand title="Want this on your roof?" text="Tell us about your plant and we will recommend the right setup for it." />

      {items.length ? <JsonLd schema={galleryImagesSchema(items)} /> : null}
    </>
  );
}
