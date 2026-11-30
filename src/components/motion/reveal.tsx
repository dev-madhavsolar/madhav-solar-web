import type { CSSProperties, ElementType, HTMLAttributes, ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Stagger within a group, in ms. */
  delay?: number;
  /** Travel distance before settling. 0 gives a pure fade. */
  shift?: number;
  /** Starting scale, grown to 1 on entry. */
  scale?: number;
  /**
   * Plays on first paint with CSS alone instead of waiting for JavaScript. Use for
   * above-the-fold content: a heading is often the largest paint on a page, and
   * holding it hidden until JS runs delays that metric.
   */
  immediate?: boolean;
  as?: ElementType;
} & Omit<HTMLAttributes<HTMLElement>, "children" | "className" | "style">;

/**
 * A scroll-triggered entrance. Only attributes here, with no client component per
 * element: one <RevealObserver /> releases them all, so a page full of sections adds
 * nothing to hydrate. The reduced-motion escape lives in one place, globals.css.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  shift,
  scale,
  immediate = false,
  as: Tag = "div",
  ...rest
}: RevealProps) {
  return (
    <Tag
      {...rest}
      data-reveal={immediate ? "load" : ""}
      style={
        {
          ...(delay ? { "--reveal-delay": `${delay}ms` } : {}),
          ...(shift !== undefined ? { "--reveal-shift": `${shift}px` } : {}),
          ...(scale !== undefined ? { "--reveal-scale": scale } : {}),
        } as CSSProperties
      }
      className={className}
    >
      {children}
    </Tag>
  );
}
