"use client";

import * as React from "react";
import { CalendarClockIcon, ExternalLinkIcon, PencilIcon, RotateCcwIcon, SendIcon, XCircleIcon } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import type { SocialBatch, SocialBatchResult, SocialPost } from "@/lib/api/types";
import { formatDateTime } from "@/lib/format";
import { useMutation } from "@/lib/hooks/use-mutation";
import { NetworkIcon, SocialStatusBadge, contentLabel, isScheduled, networkLabel } from "./social-labels";
import { socialApi } from "./socialApi";

type Confirming = "cancel" | "publish" | null;

/** Keeps Escape from closing the post behind an open confirmation as well. */
const IGNORE = () => undefined;

/** One post across its accounts, with what can still be done to it. */
export function PostDetails({
  batch: initial,
  onClose,
  onChanged,
  onEdit,
}: {
  batch: SocialBatch;
  onClose: () => void;
  /** After anything changed, so the history can reload. */
  onChanged: () => void;
  onEdit: (batch: SocialBatch) => void;
}) {
  const [batch, setBatch] = React.useState(initial);
  const [confirming, setConfirming] = React.useState<Confirming>(null);
  const { run, pending } = useMutation();

  const scheduled = isScheduled(batch);
  const anySent = batch.posts.some((post) => post.status === "SENT");

  function settle(result: SocialBatchResult | null, success: string) {
    setConfirming(null);
    if (!result) return;
    setBatch(result.batch);
    onChanged();
    if (result.problems.length) toast.error(result.problems.join(" "));
    else toast.success(success);
  }

  async function retry(post: SocialPost) {
    const result = await run((token) => socialApi.retry(token, post.id));
    if (!result) return;

    setBatch((current) => ({
      ...current,
      posts: current.posts.map((other) => (other.id === result.id ? result : other)),
    }));
    onChanged();
    if (result.status === "FAILED") toast.error(result.error ?? "The post did not go out.");
    else if (result.status === "SCHEDULED") toast.success("Scheduled again.");
    else toast.success("Sent again.");
  }

  const footer = scheduled ? (
    <>
      <Button variant="outline" className="mr-auto text-destructive" disabled={pending} onClick={() => setConfirming("cancel")}>
        <XCircleIcon />
        Cancel post
      </Button>
      <Button variant="outline" disabled={pending} onClick={() => setConfirming("publish")}>
        <SendIcon />
        Post now
      </Button>
      <Button disabled={pending} onClick={() => onEdit(batch)}>
        <PencilIcon />
        Change
      </Button>
    </>
  ) : (
    <Button variant="outline" onClick={onClose}>
      Close
    </Button>
  );

  return (
    <>
      <Modal
        open
        title={batch.title}
        description={`${contentLabel(batch.contentType)} · ${formatDateTime(batch.createdAt)}`}
        onClose={confirming ? IGNORE : onClose}
        className="max-w-2xl"
        footer={footer}
      >
        <div className="flex flex-col gap-4">
          {scheduled && batch.scheduledFor ? (
            <p className="flex items-center gap-2 rounded-md bg-accent px-3 py-2 text-sm text-accent-foreground">
              <CalendarClockIcon className="size-4 shrink-0" aria-hidden />
              Scheduled for {formatDateTime(batch.scheduledFor)}, India time.
            </p>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row">
            {batch.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- an admin thumbnail
              <img
                src={batch.imageUrl}
                alt={batch.imageAlt ?? ""}
                className="size-32 shrink-0 rounded-md border border-border bg-white object-contain"
              />
            ) : null}
            <div className="min-w-0 flex-1 text-sm">
              <p className="whitespace-pre-wrap break-words">{batch.caption}</p>
              {batch.hashtags.length ? (
                <p className="mt-2 flex flex-wrap gap-1">
                  {batch.hashtags.map((tag) => (
                    <span key={tag} className="rounded-sm bg-accent px-1.5 py-0.5 text-xs font-medium text-accent-foreground">
                      #{tag}
                    </span>
                  ))}
                </p>
              ) : null}
              {batch.linkUrl ? (
                <a
                  href={batch.linkUrl}
                  target="_blank"
                  rel="noopener"
                  className="mt-2 block truncate text-xs text-primary underline"
                >
                  {batch.linkUrl}
                </a>
              ) : null}
            </div>
          </div>

          <section aria-label="Accounts" className="flex flex-col gap-1.5">
            <h3 className="text-xs font-medium text-muted-foreground">Accounts</h3>
            <ul className="flex flex-col gap-1.5">
              {batch.posts.map((post) => (
                <li key={post.id} className="rounded-md border border-border p-2.5 text-sm">
                  <div className="flex items-center gap-2.5">
                    <NetworkIcon service={post.service} className="size-4 shrink-0" />
                    <span className="min-w-0 flex-1 truncate">
                      <span className="font-medium">{networkLabel(post.service)}</span>
                      <span className="text-muted-foreground"> · {post.channelName}</span>
                    </span>
                    {post.externalUrl ? (
                      <a
                        href={post.externalUrl}
                        target="_blank"
                        rel="noopener"
                        aria-label={`View on ${networkLabel(post.service)}`}
                        title={`View on ${networkLabel(post.service)}`}
                        className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground"
                      >
                        <ExternalLinkIcon className="size-4" aria-hidden />
                      </a>
                    ) : null}
                    {post.status === "FAILED" ? (
                      <Button variant="ghost" size="sm" disabled={pending} onClick={() => void retry(post)}>
                        <RotateCcwIcon />
                        Retry
                      </Button>
                    ) : null}
                    <SocialStatusBadge status={post.status} />
                  </div>
                  {post.error ? <p className="mt-1.5 text-xs text-destructive">{post.error}</p> : null}
                  {post.status === "SENT" && post.sentAt ? (
                    <p className="mt-1 text-xs text-muted-foreground">Posted {formatDateTime(post.sentAt)}.</p>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>

          {anySent ? (
            <p className="text-xs text-muted-foreground">
              Buffer can&apos;t take back a post that has gone out. To remove one, open it with its link above and delete it
              on the network.
            </p>
          ) : null}
        </div>
      </Modal>

      <ConfirmDialog
        open={confirming === "cancel"}
        title="Cancel this post?"
        description="It won't go out to any account. It stays in the history as cancelled."
        confirmLabel="Cancel post"
        cancelLabel="Keep it"
        tone="danger"
        busy={pending}
        onConfirm={() => void run((token) => socialApi.cancel(token, batch.id)).then((result) => settle(result, "Post cancelled."))}
        onCancel={() => setConfirming(null)}
      />
      <ConfirmDialog
        open={confirming === "publish"}
        title="Post it now?"
        description={
          batch.scheduledFor
            ? `It goes out to its accounts straight away, instead of ${formatDateTime(batch.scheduledFor)}.`
            : "It goes out to its accounts straight away."
        }
        confirmLabel="Post now"
        busy={pending}
        onConfirm={() => void run((token) => socialApi.publishNow(token, batch.id)).then((result) => settle(result, "Posting now."))}
        onCancel={() => setConfirming(null)}
      />
    </>
  );
}
