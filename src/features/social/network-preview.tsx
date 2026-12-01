"use client";

import * as React from "react";
import type { SocialNetwork, SocialNetworkText } from "@/lib/api/types";
import { useAuthToken } from "@/lib/store/hooks";
import { cn } from "@/lib/utils";
import { NetworkIcon, networkLabel } from "./social-labels";
import { socialApi } from "./socialApi";

/** Long enough that typing doesn't send a request per key. */
const PREVIEW_DELAY_MS = 300;

/**
 * Exactly what each chosen network will receive. The API builds the text, as it does
 * when posting, so the preview can't drift from what really goes out.
 */
export function NetworkPreview({
  caption,
  hashtags,
  link,
  services,
  imageUrl,
}: {
  caption: string;
  hashtags: string[];
  link: string | null;
  /** The networks of the accounts ticked, in order. */
  services: SocialNetwork[];
  imageUrl: string | null;
}) {
  const token = useAuthToken();
  const [networks, setNetworks] = React.useState<SocialNetworkText[] | null>(null);
  const [chosen, setChosen] = React.useState<SocialNetwork | null>(null);

  React.useEffect(() => {
    if (!token) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      socialApi
        .preview(token, { caption, hashtags, link })
        .then((result) => {
          if (!cancelled) setNetworks(result.networks);
        })
        // Only a convenience: posting checks everything again and reports its own errors.
        .catch(() => undefined);
    }, PREVIEW_DELAY_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [token, caption, hashtags, link]);

  if (!services.length) {
    return <p className="text-xs text-muted-foreground">Tick an account to see how the post will look there.</p>;
  }

  const active = chosen && services.includes(chosen) ? chosen : services[0];
  const result = networks?.find((network) => network.service === active);

  return (
    <div className="flex flex-col gap-2">
      <div role="tablist" aria-label="Preview for" className="flex flex-wrap gap-1">
        {services.map((service) => (
          <button
            key={service}
            type="button"
            role="tab"
            aria-selected={service === active}
            onClick={() => setChosen(service)}
            title={networkLabel(service)}
            className={cn(
              "flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium transition-colors",
              service === active
                ? "border-primary bg-accent text-accent-foreground"
                : "border-border text-muted-foreground hover:text-foreground",
            )}
          >
            <NetworkIcon service={service} className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{shortLabel(service)}</span>
          </button>
        ))}
      </div>

      <div role="tabpanel" aria-label={`${networkLabel(active)} preview`} className="rounded-md border border-border bg-card">
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- an admin preview
          <img src={imageUrl} alt="" className="aspect-[4/3] w-full rounded-t-md border-b border-border bg-white object-contain" />
        ) : null}
        <p className="max-h-72 overflow-y-auto whitespace-pre-wrap break-words p-2.5 text-sm">
          {result ? result.text || <span className="text-muted-foreground">Start writing to see the post.</span> : "…"}
        </p>
      </div>

      {result ? (
        <ul className="flex flex-col gap-0.5 text-xs text-muted-foreground">
          <li className="tabular">
            {result.length.toLocaleString("en-IN")} / {result.limit.toLocaleString("en-IN")} characters
            {active === "twitter" && link ? " (X counts any link as 23)" : ""}
          </li>
          {notesFor(active, result, hashtags.length > 0, Boolean(link)).map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function shortLabel(service: SocialNetwork) {
  return service === "googlebusiness" ? "Google" : service === "twitter" ? "X" : networkLabel(service);
}

/** Why a network's text differs from what was written. */
function notesFor(service: SocialNetwork, result: SocialNetworkText, hasHashtags: boolean, hasLink: boolean) {
  const notes: string[] = [];
  if (result.shortened) notes.push("The caption is shortened to fit.");
  if (result.hashtagsLeftOut) {
    notes.push(
      result.hashtagsLeftOut === 1
        ? "The last hashtag is left off to fit."
        : `The last ${result.hashtagsLeftOut} hashtags are left off to fit.`,
    );
  }
  if (service === "googlebusiness" && hasHashtags) notes.push("Hashtags do nothing on Google, so they're left off.");
  if (service === "googlebusiness" && hasLink) notes.push("The link becomes a Learn more button.");
  if (service === "instagram" && hasLink) notes.push("Instagram links aren't clickable, so the address is shown to read.");
  return notes;
}
