import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Soft tinted fills rather than saturated blocks, so a table of badges stays
 * neutral enough for the accent colour to still mean something.
 */
export const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium [&_svg]:size-3",
  {
    variants: {
      tone: {
        neutral: "bg-secondary text-secondary-foreground",
        accent: "bg-accent text-accent-foreground",
        success:
          "bg-[color-mix(in_oklch,var(--success)_16%,transparent)] text-success",
        warning:
          "bg-[color-mix(in_oklch,var(--warning)_18%,transparent)] text-warning",
        danger:
          "bg-[color-mix(in_oklch,var(--destructive)_16%,transparent)] text-destructive",
        info: "bg-[color-mix(in_oklch,var(--info)_16%,transparent)] text-info",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
