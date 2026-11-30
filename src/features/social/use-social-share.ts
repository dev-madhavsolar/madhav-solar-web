"use client";

import * as React from "react";
import type { SocialTarget } from "@/lib/api/types";
import { useApi } from "@/lib/hooks/use-api";
import { socialApi } from "./socialApi";

/**
 * Drives the share dialog on a list page. `share` is the row's button, so it opens
 * regardless and explains if posting isn't set up. `offer` follows saving something
 * new, and stays quiet until posting works, so it never nags during setup.
 */
export function useSocialShare() {
  const [target, setTarget] = React.useState<SocialTarget | null>(null);

  const fetcher = React.useCallback((token: string) => socialApi.status(token), []);
  const { data: status } = useApi(fetcher, { toastOnError: false });
  const ready = Boolean(status?.ready);

  const share = React.useCallback((next: SocialTarget) => setTarget(next), []);
  const offer = React.useCallback(
    (next: SocialTarget) => {
      if (ready) setTarget(next);
    },
    [ready],
  );
  const close = React.useCallback(() => setTarget(null), []);

  return { target, share, offer, close };
}
