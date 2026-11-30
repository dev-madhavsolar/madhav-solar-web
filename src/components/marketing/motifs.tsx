import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Decorative marks from the company's banners. All hidden from assistive tech. */

export function DotRow({ className, vertical = false }: { className?: string; vertical?: boolean }) {
  return (
    <span aria-hidden className={cn("inline-flex gap-2", vertical && "flex-col", className)}>
      {[0, 1, 2, 3, 4].map((dot) => (
        <span key={dot} className="size-1.5 rounded-full bg-current" />
      ))}
    </span>
  );
}

export function SquarePair({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 54 54" fill="none" className={cn("size-12", className)}>
      <rect x="1" y="26" width="27" height="27" fill="currentColor" />
      <rect x="27" y="1" width="26" height="26" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function Starburst({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 100 100" fill="none" className={cn("size-24", className)}>
      {[0, 45, 90, 135].map((angle) => (
        <line
          key={angle}
          x1="50"
          y1="2"
          x2="50"
          y2="98"
          stroke="currentColor"
          strokeWidth="0.8"
          transform={`rotate(${angle} 50 50)`}
        />
      ))}
    </svg>
  );
}

/** The clip shape behind `.notch-clip`. Rendered once, in the site layout. */
export function NotchClipDefs() {
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      <defs>
        <clipPath id="notch-clip" clipPathUnits="objectBoundingBox">
          <path d="M0,0.15 L0.27,0.15 C0.325,0.15 0.345,0 0.41,0 L1,0 L1,1 L0,1 Z" />
        </clipPath>
      </defs>
    </svg>
  );
}

/**
 * A photo cut with the banners' stepped top edge, with the matching outline sitting
 * just off it. The outline stretches with the box and keeps a constant line weight.
 */
export function NotchFrame({
  children,
  className,
  outlineClassName = "text-brand",
}: {
  children: ReactNode;
  className?: string;
  outlineClassName?: string;
}) {
  return (
    <div className={cn("relative", className)}>
      <svg
        aria-hidden
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className={cn(
          "pointer-events-none absolute -inset-2.5 size-[calc(100%+1.25rem)] overflow-visible sm:-inset-3 sm:size-[calc(100%+1.5rem)]",
          outlineClassName,
        )}
      >
        <path
          d="M0,15 L27,15 C32.5,15 34.5,0 41,0 L100,0 L100,100 L0,100 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="notch-clip relative size-full overflow-hidden">{children}</div>
    </div>
  );
}
