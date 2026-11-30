"use client";

import { useSyncExternalStore, type CSSProperties, type ReactNode } from "react";

const subscribe = () => () => {};

/**
 * A row of items drifting sideways on a seamless loop. The loop needs the items
 * twice; the copy is hidden from assistive tech and added in the browser only, so
 * the server HTML carries each item, and each link, once.
 */
export function Marquee({
  children,
  durationSeconds,
  className,
}: {
  children: ReactNode;
  durationSeconds: number;
  className?: string;
}) {
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);

  return (
    <div
      className={`marquee ${className ?? ""}`}
      data-ready={mounted || undefined}
      style={{ "--marquee-duration": `${durationSeconds}s` } as CSSProperties}
    >
      <ul className="marquee-track">{children}</ul>
      {mounted ? (
        <ul className="marquee-track" aria-hidden>
          {children}
        </ul>
      ) : null}
    </div>
  );
}
