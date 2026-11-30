"use client";

import { useEffect } from "react";

const SELECTOR = '[data-reveal=""]:not([data-revealed])';

/**
 * Releases every <Reveal /> as it scrolls into view, once. A mutation observer picks
 * up content added later, whether streamed in, filtered in or from a new route.
 */
export function RevealObserver() {
  useEffect(() => {
    const intersection = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-revealed", "");
            intersection.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );

    const watch = () => {
      document.querySelectorAll(SELECTOR).forEach((node) => intersection.observe(node));
    };
    watch();

    const mutation = new MutationObserver(watch);
    mutation.observe(document.body, { childList: true, subtree: true });

    return () => {
      intersection.disconnect();
      mutation.disconnect();
    };
  }, []);

  return null;
}
