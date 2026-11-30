import type { ReactNode } from "react";

import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

import { DotRow } from "./motifs";

/** One heading pattern for every section, so the page reads as one document. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "light",
  as: Heading = "h2",
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  tone?: "light" | "dark";
  as?: "h1" | "h2";
  className?: string;
}) {
  return (
    <Reveal
      className={cn(
        "flex max-w-3xl flex-col gap-3",
        align === "center" && "mx-auto items-center text-center",
        className,
      )}
    >
      {eyebrow ? (
        <p
          className={cn(
            "flex items-center gap-3 text-sm font-semibold tracking-wide",
            tone === "dark" ? "text-brand" : "text-primary",
          )}
        >
          <DotRow className="text-sun" />
          {eyebrow}
        </p>
      ) : null}
      <Heading
        className={cn(
          "text-3xl leading-tight font-semibold tracking-tight sm:text-4xl",
          tone === "dark" && "text-on-ink",
        )}
      >
        {title}
      </Heading>
      {description ? (
        <p
          className={cn(
            "text-base leading-relaxed sm:text-lg",
            tone === "dark" ? "text-on-ink-muted" : "text-muted-foreground",
          )}
        >
          {description}
        </p>
      ) : null}
    </Reveal>
  );
}
