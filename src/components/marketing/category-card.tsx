import Image from "next/image";
import Link from "next/link";
import { ArrowUpRightIcon } from "lucide-react";

import { Reveal } from "@/components/motion/reveal";
import type { Category } from "@/lib/api/types";

export function CategoryCard({ category, delay = 0 }: { category: Category; delay?: number }) {
  return (
    <Reveal
      as="article"
      delay={delay}
      className="group relative flex items-center gap-4 overflow-hidden rounded-xl border border-border bg-card p-3 transition-[box-shadow,border-color,transform] duration-base hover:-translate-y-0.5 hover:border-brand/60 hover:shadow-lift"
    >
      <div className="size-20 shrink-0 overflow-hidden rounded-lg bg-white sm:size-24">
        {category.image ? (
          <Image
            src={category.image.url}
            alt={category.image.alt}
            width={category.image.width}
            height={category.image.height}
            sizes="96px"
            className="zoom-on-hover size-full object-contain"
          />
        ) : null}
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="font-sans text-[0.95rem] leading-snug font-semibold">
          <Link
            href={`/products/category/${category.slug}`}
            className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring"
          >
            {category.name}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {category.productCount} {category.productCount === 1 ? "product" : "products"}
        </p>
      </div>
      <ArrowUpRightIcon
        className="size-5 shrink-0 text-muted-foreground transition-[color,transform] duration-base group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
        aria-hidden
      />
    </Reveal>
  );
}
