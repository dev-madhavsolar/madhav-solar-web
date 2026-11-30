import Link from "next/link";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

export const ctaVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-lg font-semibold whitespace-nowrap transition-[background-color,color,border-color,box-shadow,transform] duration-base ease-(--ease-standard) active:scale-[0.98] [&_svg]:size-[1.1em] [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "sheen bg-primary text-primary-foreground shadow-sm hover:bg-[#256f23] hover:shadow-md",
        whatsapp: "sheen bg-whatsapp-strong text-white shadow-sm hover:bg-[#0c6636] hover:shadow-md",
        outline: "border-2 border-foreground/15 bg-white text-foreground hover:border-primary hover:text-primary",
        ink: "sheen bg-ink text-on-ink hover:bg-ink-raised",
        onInk: "border-2 border-on-ink/30 text-on-ink hover:border-brand hover:text-brand",
        brand: "sheen bg-brand text-ink hover:bg-[#59b84c]",
      },
      size: {
        md: "h-11 px-5 text-sm",
        lg: "h-12 px-6 text-base",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type CtaLinkProps = VariantProps<typeof ctaVariants> &
  Omit<ComponentProps<typeof Link>, "children"> & { children: ReactNode };

/** A link dressed as a button. Off-site links take a plain anchor via `href` as a string. */
export function CtaLink({ variant, size, className, children, ...props }: CtaLinkProps) {
  return (
    <Link className={cn(ctaVariants({ variant, size }), className)} {...props}>
      {children}
    </Link>
  );
}

export function CtaAnchor({
  variant,
  size,
  className,
  children,
  ...props
}: VariantProps<typeof ctaVariants> & ComponentProps<"a">) {
  return (
    <a className={cn(ctaVariants({ variant, size }), className)} {...props}>
      {children}
    </a>
  );
}
