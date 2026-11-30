"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageOffIcon } from "lucide-react";

import type { ImageView } from "@/lib/api/types";
import { cn } from "@/lib/utils";

export function ProductGallery({ images, name }: { images: ImageView[]; name: string }) {
  const [selected, setSelected] = useState(0);
  const current = images[selected];

  if (!current) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-2xl border border-border bg-muted text-muted-foreground">
        <ImageOffIcon className="size-10" aria-label={`No photo of ${name} yet`} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="group relative aspect-square overflow-hidden rounded-2xl border border-border bg-white">
        {/* Every image is in the markup, so crawlers see them all; only one shows at a time. */}
        {images.map((image, index) => (
          <Image
            key={image.url}
            src={image.url}
            alt={image.alt}
            width={image.width}
            height={image.height}
            // The first photo is usually the largest paint on the page.
            preload={index === 0}
            sizes="(min-width: 1024px) 46vw, 100vw"
            aria-hidden={index !== selected}
            className={cn(
              "absolute inset-0 size-full object-contain p-4 transition-[opacity,transform] duration-base group-hover:scale-[1.03]",
              index === selected ? "opacity-100" : "pointer-events-none opacity-0",
            )}
          />
        ))}
      </div>

      {images.length > 1 ? (
        <ul className="flex flex-wrap gap-2">
          {images.map((image, index) => (
            <li key={image.url}>
              <button
                type="button"
                onClick={() => setSelected(index)}
                aria-label={`Show photo ${index + 1} of ${images.length}`}
                aria-pressed={index === selected}
                className={cn(
                  "size-20 overflow-hidden rounded-lg border-2 bg-white p-1 transition-colors duration-fast",
                  index === selected ? "border-primary" : "border-border hover:border-brand",
                )}
              >
                <Image
                  src={image.url}
                  alt=""
                  width={image.width}
                  height={image.height}
                  sizes="80px"
                  className="size-full object-contain"
                />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
