"use client";

import * as React from "react";
import type { SocialTarget } from "@/lib/api/types";
import { PostComposer } from "./post-composer";

/** The share button on a product, blog post or gallery row: the composer, started from that item. */
export function ShareModal({ target, onClose }: { target: SocialTarget | null; onClose: () => void }) {
  const mode = React.useMemo(() => (target ? { kind: "share" as const, target } : null), [target]);
  if (!mode) return null;
  // Keyed, so opening it always starts from the item's own draft.
  return <PostComposer key={`${mode.target.contentType}-${mode.target.contentId}`} mode={mode} onClose={onClose} />;
}
