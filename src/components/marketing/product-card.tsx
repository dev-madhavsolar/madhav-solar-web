import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, ImageOffIcon } from "lucide-react";

import { Reveal } from "@/components/motion/reveal";
import type { Product } from "@/lib/api/types";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

const CARD_SIZES = "(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, 46vw";

export function ProductCard({
  product,
  delay = 0,
  headingLevel = "h3",
  aboveFold = false,
  className,
}: {
  product: Product;
  delay?: number;
  headingLevel?: "h2" | "h3";
  /** At the top of a listing: shown from first paint, with its image loaded first. */
  aboveFold?: boolean;
  className?: string;
}) {
  const image = product.images[0];
  const Heading = headingLevel;

  return (
    <Reveal
      as="article"
      delay={delay}
      immediate={aboveFold}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-card transition-[box-shadow,border-color,transform] duration-base hover:-translate-y-1 hover:border-brand/60 hover:shadow-lift",
        className,
      )}
    >
      <div className="relative aspect-square overflow-hidden bg-white">
        {image ? (
          <Image
            src={image.url}
            alt={image.alt}
            width={image.width}
            height={image.height}
            sizes={CARD_SIZES}
            {...(aboveFold ? { loading: "eager" as const, fetchPriority: "high" as const } : {})}
            className="zoom-on-hover size-full object-contain p-2 sm:p-3"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground">
            <ImageOffIcon className="size-8" aria-hidden />
          </div>
        )}
        {product.isFeatured ? (
          <span className="absolute top-2 left-2 bg-brand px-1.5 py-0.5 text-[0.7rem] font-semibold text-ink sm:top-3 sm:left-3 sm:px-2 sm:text-xs">
            Popular
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 border-t border-border p-3 sm:gap-2 sm:p-4">
        <p className="line-clamp-1 text-xs font-medium text-sun-strong">{product.category.name}</p>
        <Heading className="line-clamp-3 font-sans text-sm leading-snug font-semibold sm:line-clamp-2 sm:min-h-[2.75rem] sm:text-[0.95rem]">
          {/* The whole card is the link, with one accessible name and one tab stop. */}
          <Link href={`/products/${product.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring">
            {product.name}
          </Link>
        </Heading>
        <p className="hidden text-sm leading-relaxed text-muted-foreground sm:line-clamp-2">
          {product.shortDescription}
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <p className="font-display text-base font-semibold sm:text-lg">{formatPrice(product.price)}</p>
          <span
            aria-hidden
            className="flex size-8 items-center justify-center rounded-full bg-accent sm:size-9 text-accent-foreground transition-colors duration-base group-hover:bg-primary group-hover:text-primary-foreground"
          >
            <ArrowRightIcon className="size-4 transition-transform duration-base group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Reveal>
  );
}
