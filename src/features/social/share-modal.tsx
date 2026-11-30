"use client";

import * as React from "react";
import Link from "next/link";
import { ExternalLinkIcon } from "lucide-react";
import { toast } from "sonner";
import { FormField } from "@/components/common/form-field";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import type { SocialDraftChannel, SocialPost, SocialTarget } from "@/lib/api/types";
import { formatDate } from "@/lib/format";
import { useApi } from "@/lib/hooks/use-api";
import { useMutation } from "@/lib/hooks/use-mutation";
import { NetworkIcon, SocialStatusBadge, networkLabel } from "./social-labels";
import { socialApi } from "./socialApi";

/** Posted already, on its way, or unable to take this item. A failed post can go again. */
function canPost(channel: SocialDraftChannel) {
  return !channel.blockedReason && (!channel.previous || channel.previous.status === "FAILED");
}

export function ShareModal({ target, onClose }: { target: SocialTarget | null; onClose: () => void }) {
  if (!target) return null;
  // Keyed, so opening it always starts from the item's own draft.
  return <ShareDialog key={`${target.contentType}-${target.contentId}`} target={target} onClose={onClose} />;
}

function ShareDialog({ target, onClose }: { target: SocialTarget; onClose: () => void }) {
  const fetcher = React.useCallback((token: string) => socialApi.draft(token, target), [target]);
  const { data: draft, error } = useApi(fetcher);

  const [editedCaption, setEditedCaption] = React.useState<string | null>(null);
  const [unticked, setUnticked] = React.useState<ReadonlySet<string>>(new Set());
  const [results, setResults] = React.useState<SocialPost[] | null>(null);
  const { run, pending } = useMutation();

  const caption = editedCaption ?? draft?.caption ?? "";
  const channels = draft?.channels ?? [];
  const chosen = channels.filter((channel) => canPost(channel) && !unticked.has(channel.id));
  const captionMissing = !caption.trim();

  function toggle(id: string, checked: boolean) {
    setUnticked((previous) => {
      const next = new Set(previous);
      if (checked) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function post() {
    const result = await run((token) =>
      socialApi.publish(token, { ...target, caption, channelIds: chosen.map((channel) => channel.id) }),
    );
    if (!result) return;

    setResults(result.posts);
    const failed = result.posts.filter((item) => item.status === "FAILED").length;
    if (failed) {
      toast.error(failed === result.posts.length ? "The post did not go out." : `${failed} of ${result.posts.length} did not go out.`);
    } else {
      toast.success("Sent to your social accounts.");
    }
  }

  const footer = results ? (
    <Button onClick={onClose}>Done</Button>
  ) : draft?.ready ? (
    <>
      <Button variant="outline" onClick={onClose}>
        Not now
      </Button>
      <Button onClick={() => void post()} disabled={pending || captionMissing || chosen.length === 0}>
        {pending ? "Posting…" : chosen.length === 1 ? "Post to 1 account" : `Post to ${chosen.length} accounts`}
      </Button>
    </>
  ) : (
    <Button variant="outline" onClick={onClose}>
      Close
    </Button>
  );

  return (
    <Modal
      open
      title="Share on social media"
      description={draft?.title}
      onClose={onClose}
      className="max-w-xl"
      footer={footer}
    >
      {results ? (
        <ShareResults posts={results} />
      ) : !draft ? (
        error ? (
          <p className="text-sm text-muted-foreground">{error}</p>
        ) : (
          <div className="flex flex-col gap-2" aria-label="Loading">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        )
      ) : !draft.ready ? (
        <p className="text-sm text-muted-foreground">
          {draft.problem}{" "}
          <Link href="/admin/social" className="font-medium text-primary underline">
            See how to set it up
          </Link>
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="flex gap-3">
            {draft.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- an admin thumbnail
              <img src={draft.imageUrl} alt="" className="size-20 shrink-0 rounded-sm border border-border bg-white object-cover" />
            ) : null}
            <div className="min-w-0 flex-1">
              <FormField label="Caption" htmlFor="social-caption" error={captionMissing ? "Write a caption." : undefined} required>
                <Textarea rows={5} value={caption} maxLength={2000} onChange={(event) => setEditedCaption(event.target.value)} />
              </FormField>
            </div>
          </div>
          <p className="truncate text-xs text-muted-foreground">Links to {draft.link}</p>

          {channels.length ? (
            <fieldset className="flex flex-col gap-1.5">
              <legend className="mb-1 text-xs font-medium text-muted-foreground">Post to</legend>
              {channels.map((channel) => (
                <ChannelOption
                  key={channel.id}
                  channel={channel}
                  checked={canPost(channel) && !unticked.has(channel.id)}
                  captionLength={caption.trim().length}
                  onChange={(checked) => toggle(channel.id, checked)}
                />
              ))}
            </fieldset>
          ) : (
            <p className="text-sm text-muted-foreground">
              No accounts are connected yet. Connect them in Buffer, and they appear here.
            </p>
          )}
        </div>
      )}
    </Modal>
  );
}

function ChannelOption({
  channel,
  checked,
  captionLength,
  onChange,
}: {
  channel: SocialDraftChannel;
  checked: boolean;
  captionLength: number;
  onChange: (checked: boolean) => void;
}) {
  const label = networkLabel(channel.service);
  const available = canPost(channel);

  return (
    <label
      className={`flex items-start gap-2.5 rounded-md border border-border p-2.5 text-sm ${available ? "cursor-pointer" : "bg-muted"}`}
    >
      <input
        type="checkbox"
        checked={checked}
        disabled={!available}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 size-4 accent-primary"
      />
      <NetworkIcon service={channel.service} className="mt-0.5 size-4 shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="block font-medium">
          {label}
          <span className="font-normal text-muted-foreground"> · {channel.name}</span>
        </span>
        <ChannelNote channel={channel} label={label} captionLength={captionLength} />
      </span>
    </label>
  );
}

function ChannelNote({
  channel,
  label,
  captionLength,
}: {
  channel: SocialDraftChannel;
  label: string;
  captionLength: number;
}) {
  const note = "block text-xs text-muted-foreground";
  const { previous, blockedReason, captionRoom } = channel;

  if (blockedReason) return <span className={note}>{blockedReason}</span>;

  if (previous?.status === "SENT") {
    return (
      <span className={note}>
        Already posted{previous.sentAt ? ` on ${formatDate(previous.sentAt)}` : ""}.{" "}
        {previous.externalUrl ? (
          <a href={previous.externalUrl} target="_blank" rel="noopener" className="underline">
            View post
          </a>
        ) : null}
      </span>
    );
  }
  if (previous && previous.status !== "FAILED") {
    return <span className={note}>Posting now.</span>;
  }
  if (previous?.status === "FAILED") {
    return <span className="block text-xs text-destructive">Failed last time: {previous.error}</span>;
  }
  if (captionLength > captionRoom) {
    return <span className={note}>The caption will be shortened to fit on {label}.</span>;
  }
  return null;
}

function ShareResults({ posts }: { posts: SocialPost[] }) {
  if (!posts.length) {
    return <p className="text-sm text-muted-foreground">Those accounts already have this post, so nothing new was sent.</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-1.5">
        {posts.map((post) => (
          <li key={post.id} className="rounded-md border border-border p-2.5 text-sm">
            <div className="flex items-center gap-2.5">
              <NetworkIcon service={post.service} className="size-4 shrink-0" />
              <span className="min-w-0 flex-1 truncate">
                <span className="font-medium">{networkLabel(post.service)}</span>
                <span className="text-muted-foreground"> · {post.channelName}</span>
              </span>
              {post.externalUrl ? (
                <a href={post.externalUrl} target="_blank" rel="noopener" aria-label={`View on ${networkLabel(post.service)}`} className="text-muted-foreground hover:text-foreground">
                  <ExternalLinkIcon className="size-4" aria-hidden />
                </a>
              ) : null}
              <SocialStatusBadge status={post.status} />
            </div>
            {post.error ? <p className="mt-1.5 text-xs text-destructive">{post.error}</p> : null}
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">
        Buffer publishes each post within a moment. See the final result, or retry a failed one, under{" "}
        <Link href="/admin/social" className="font-medium text-primary underline">
          Social media
        </Link>
        .
      </p>
    </div>
  );
}
