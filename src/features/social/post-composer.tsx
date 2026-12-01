"use client";

import * as React from "react";
import Link from "next/link";
import { CalendarClockIcon, ExternalLinkIcon, SendIcon } from "lucide-react";
import { toast } from "sonner";
import { FormField } from "@/components/common/form-field";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { ImageField } from "@/features/media/image-field";
import { altTextProblem, type ImageDraft } from "@/features/media/mediaApi";
import type { SocialBatch, SocialDraft, SocialDraftChannel, SocialPost, SocialTarget } from "@/lib/api/types";
import { formatDate, formatDateTime } from "@/lib/format";
import { useApi } from "@/lib/hooks/use-api";
import { useMutation } from "@/lib/hooks/use-mutation";
import { cn } from "@/lib/utils";
import { HashtagInput } from "./hashtag-input";
import { STARTER_HASHTAGS } from "./hashtags";
import { NetworkPreview } from "./network-preview";
import { fromIstInput, scheduleProblem, suggestedScheduleTime, toIstInput } from "./schedule";
import { NetworkIcon, SocialStatusBadge, networkLabel } from "./social-labels";
import { socialApi } from "./socialApi";

const CAPTION_LIMIT = 2000;

/** What the composer is for: a post written from scratch, an item to share, or a scheduled post to change. */
export type ComposerMode =
  | { kind: "new" }
  | { kind: "share"; target: SocialTarget }
  | { kind: "edit"; batch: SocialBatch };

const TITLES: Record<ComposerMode["kind"], string> = {
  new: "New post",
  share: "Share on social media",
  edit: "Change scheduled post",
};

export function PostComposer({
  mode,
  onClose,
  onSaved,
}: {
  mode: ComposerMode;
  onClose: () => void;
  /** After something was posted, scheduled or changed, so a list can reload. */
  onSaved?: () => void;
}) {
  const target = mode.kind === "share" ? mode.target : undefined;
  const fetcher = React.useCallback((token: string) => socialApi.draft(token, target), [target]);
  const { data: draft, error } = useApi(fetcher);

  const description =
    mode.kind === "share" ? (draft?.title ?? undefined) : mode.kind === "edit" ? mode.batch.title : "Write once, and post it to each account.";

  // Wide enough for the form and its preview side by side.
  const modalClass = "max-w-4xl";

  if (!draft) {
    return (
      <Modal open title={TITLES[mode.kind]} description={description} onClose={onClose} className={modalClass}>
        {error ? (
          <p className="text-sm text-muted-foreground">{error}</p>
        ) : (
          <div className="flex flex-col gap-2" aria-label="Loading">
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        )}
      </Modal>
    );
  }

  if (!draft.ready) {
    return (
      <Modal
        open
        title={TITLES[mode.kind]}
        description={description}
        onClose={onClose}
        className="max-w-lg"
        footer={
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        }
      >
        <p className="text-sm text-muted-foreground">
          {draft.problem}{" "}
          <Link href="/admin/social" className="font-medium text-primary underline">
            See how to set it up
          </Link>
        </p>
      </Modal>
    );
  }

  return (
    <ComposerForm
      mode={mode}
      draft={draft}
      title={TITLES[mode.kind]}
      description={description}
      className={modalClass}
      onClose={onClose}
      onSaved={onSaved}
    />
  );
}

/** A fresh id per opening, so a repeated request for the same post is recognised. */
function newBatchId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  // randomUUID needs a secure context; this is the same version-4 shape without one.
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** Posted, scheduled or on its way already, or unable to take this post. A failed or cancelled one can go again. */
function blockedReason(channel: SocialDraftChannel, hasImage: boolean, isItem: boolean): string | null {
  if (channel.blockedReason) return channel.blockedReason;
  if (channel.needsImage && !hasImage) {
    return isItem ? "Instagram needs a picture. Add one to this item first." : "Instagram needs a picture. Add one above.";
  }
  return null;
}

function canPost(channel: SocialDraftChannel, hasImage: boolean, isItem: boolean) {
  const previous = channel.previous?.status;
  return (
    !blockedReason(channel, hasImage, isItem) && (!previous || previous === "FAILED" || previous === "CANCELLED")
  );
}

function linkProblem(link: string): string | undefined {
  if (!link.trim()) return undefined;
  try {
    const url = new URL(link.trim());
    if (url.protocol === "https:" || url.protocol === "http:") return undefined;
  } catch {
    // Falls through to the message.
  }
  return "Enter the full link, starting with https://";
}

function ComposerForm({
  mode,
  draft,
  title,
  description,
  className,
  onClose,
  onSaved,
}: {
  mode: ComposerMode;
  draft: SocialDraft;
  title: string;
  description?: string;
  className: string;
  onClose: () => void;
  onSaved?: () => void;
}) {
  const editing = mode.kind === "edit" ? mode.batch : null;
  const isItem = mode.kind === "share";

  const [batchId] = React.useState(newBatchId);
  const [caption, setCaption] = React.useState(editing?.caption ?? draft.caption);
  const [hashtags, setHashtags] = React.useState<string[]>(editing?.hashtags ?? []);
  const [image, setImage] = React.useState<ImageDraft | null>(null);
  const [link, setLink] = React.useState("");
  const [when, setWhen] = React.useState<"now" | "later">(editing ? "later" : "now");
  const [scheduleAt, setScheduleAt] = React.useState(() =>
    editing?.scheduledFor ? toIstInput(editing.scheduledFor) : suggestedScheduleTime(),
  );
  const [unticked, setUnticked] = React.useState<ReadonlySet<string>>(new Set());
  const [attempted, setAttempted] = React.useState(false);
  const [results, setResults] = React.useState<SocialPost[] | null>(null);
  const { run, pending } = useMutation();

  const imageUrl = editing ? editing.imageUrl : mode.kind === "new" ? (image?.url ?? null) : draft.imageUrl;
  const hasImage = Boolean(imageUrl);
  const postLink = editing ? editing.linkUrl : mode.kind === "new" ? (linkProblem(link) ? null : link.trim() || null) : draft.link;

  const channels = draft.channels;
  const chosen = editing ? [] : channels.filter((channel) => canPost(channel, hasImage, isItem) && !unticked.has(channel.id));
  const services = editing
    ? editing.posts.filter((post) => post.status === "SCHEDULED").map((post) => post.service)
    : chosen.map((channel) => channel.service);
  const previewServices = [...new Set(services)];

  const errors = {
    caption: caption.trim() ? undefined : "Write a caption.",
    image: mode.kind === "new" && image ? altTextProblem(image) : undefined,
    link: mode.kind === "new" ? linkProblem(link) : undefined,
    schedule: when === "later" ? scheduleProblem(scheduleAt) : undefined,
  };
  const invalid = Object.values(errors).some(Boolean);
  const shown = (message: string | undefined) => (attempted ? message : undefined);

  const suggestions = draft.recentHashtags.length ? draft.recentHashtags : STARTER_HASHTAGS;

  function toggle(id: string, checked: boolean) {
    setUnticked((previous) => {
      const next = new Set(previous);
      if (checked) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function submit() {
    setAttempted(true);
    if (invalid) return;

    const scheduledFor = when === "later" ? fromIstInput(scheduleAt)?.toISOString() : undefined;

    if (editing) {
      const result = await run((token) =>
        socialApi.updateScheduled(token, editing.id, { caption, hashtags, scheduledFor: scheduledFor as string }),
      );
      if (!result) return;
      if (result.problems.length) toast.error(result.problems.join(" "));
      else toast.success("Changes saved.");
      onSaved?.();
      onClose();
      return;
    }

    const result = await run((token) =>
      socialApi.publish(token, {
        batchId,
        ...(mode.kind === "share" ? mode.target : {}),
        caption,
        hashtags,
        channelIds: chosen.map((channel) => channel.id),
        ...(mode.kind === "new"
          ? {
              link: link.trim() || undefined,
              image: image ? { key: image.key, altText: image.altText.trim() } : undefined,
            }
          : {}),
        scheduledFor,
      }),
    );
    if (!result) return;

    setResults(result.posts);
    onSaved?.();

    const failed = result.posts.filter((item) => item.status === "FAILED").length;
    if (failed) {
      toast.error(failed === result.posts.length ? "The post did not go out." : `${failed} of ${result.posts.length} did not go out.`);
    } else if (scheduledFor && result.posts.length) {
      toast.success(`Scheduled for ${formatDateTime(scheduledFor)}.`);
    } else if (result.posts.length) {
      toast.success("Sent to your social accounts.");
    }
  }

  const count = chosen.length;
  const submitLabel = editing
    ? "Save changes"
    : when === "later"
      ? count === 1
        ? "Schedule for 1 account"
        : `Schedule for ${count} accounts`
      : count === 1
        ? "Post to 1 account"
        : `Post to ${count} accounts`;

  const footer = results ? (
    <Button onClick={onClose}>Done</Button>
  ) : (
    <>
      <Button variant="outline" onClick={onClose}>
        {editing ? "Cancel" : "Not now"}
      </Button>
      <Button onClick={() => void submit()} disabled={pending || (!editing && count === 0)}>
        {pending ? (editing ? "Saving…" : when === "later" ? "Scheduling…" : "Posting…") : submitLabel}
      </Button>
    </>
  );

  return (
    <Modal open title={title} description={description} onClose={onClose} className={className} footer={footer}>
      {results ? (
        <ShareResults posts={results} />
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="flex flex-col gap-4">
            {mode.kind === "share" ? (
              <div className="flex items-center gap-3 rounded-md border border-border p-2.5">
                {draft.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- an admin thumbnail
                  <img src={draft.imageUrl} alt="" className="size-14 shrink-0 rounded-sm border border-border bg-white object-cover" />
                ) : null}
                <div className="min-w-0 text-xs text-muted-foreground">
                  <p className="font-medium text-foreground">{draft.title}</p>
                  <p className="truncate">Links to {draft.link}</p>
                  {draft.imageUrl ? null : <p>This item has no picture.</p>}
                </div>
              </div>
            ) : null}

            <FormField label="Caption" htmlFor="social-caption" error={shown(errors.caption)} required>
              <Textarea
                rows={6}
                value={caption}
                maxLength={CAPTION_LIMIT}
                onChange={(event) => setCaption(event.target.value)}
                placeholder="What would you like to say? Add hashtags below."
              />
            </FormField>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="social-hashtags" className="text-xs font-medium text-muted-foreground">
                Hashtags
              </label>
              <HashtagInput id="social-hashtags" value={hashtags} onChange={setHashtags} suggestions={suggestions} />
            </div>

            {mode.kind === "new" ? (
              <>
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-muted-foreground">Picture</span>
                  <ImageField
                    value={image}
                    onChange={setImage}
                    error={shown(errors.image)}
                    label="Add a picture"
                    idPrefix="social-image"
                    baseName={caption.trim().split(/\s+/).slice(0, 6).join(" ") || "Madhav Solar post"}
                  />
                  <p className="text-xs text-muted-foreground">Optional, but Instagram only takes posts with one.</p>
                </div>

                <FormField
                  label="Link"
                  htmlFor="social-link"
                  error={shown(errors.link)}
                  hint="Optional. On Google Business Profile it becomes a Learn more button."
                >
                  <Input
                    type="url"
                    value={link}
                    maxLength={500}
                    onChange={(event) => setLink(event.target.value)}
                    placeholder={draft.siteUrl ? `${draft.siteUrl}/products` : "https://"}
                  />
                </FormField>
              </>
            ) : null}

            {editing ? (
              <ReadOnlyAttachments batch={editing} />
            ) : null}

            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1.5 text-xs font-medium text-muted-foreground">When</legend>
              {editing ? null : (
                <div role="radiogroup" className="flex rounded-md border border-border p-0.5 sm:w-fit">
                  <WhenOption checked={when === "now"} onSelect={() => setWhen("now")} icon={<SendIcon />}>
                    Post now
                  </WhenOption>
                  <WhenOption checked={when === "later"} onSelect={() => setWhen("later")} icon={<CalendarClockIcon />}>
                    Schedule
                  </WhenOption>
                </div>
              )}
              {when === "later" ? (
                <FormField
                  label="Date and time (India time)"
                  htmlFor="social-schedule"
                  error={shown(errors.schedule)}
                  hint={!errors.schedule ? `Goes out ${formatDateTime(fromIstInput(scheduleAt) as Date)}.` : undefined}
                >
                  <Input
                    type="datetime-local"
                    value={scheduleAt}
                    min={toIstInput(new Date())}
                    onChange={(event) => setScheduleAt(event.target.value)}
                    className="sm:w-64"
                  />
                </FormField>
              ) : null}
            </fieldset>

            {editing ? null : channels.length ? (
              <fieldset className="flex flex-col gap-1.5">
                <legend className="mb-1.5 text-xs font-medium text-muted-foreground">Post to</legend>
                {channels.map((channel) => (
                  <ChannelOption
                    key={channel.id}
                    channel={channel}
                    available={canPost(channel, hasImage, isItem)}
                    blocked={blockedReason(channel, hasImage, isItem)}
                    checked={canPost(channel, hasImage, isItem) && !unticked.has(channel.id)}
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

          {/* Stays in view on a wide screen while the form scrolls past it. */}
          <aside className="flex flex-col gap-1.5 lg:sticky lg:top-4 lg:self-start lg:border-l lg:border-border lg:pl-5">
            <h3 className="text-xs font-medium text-muted-foreground">Preview</h3>
            <NetworkPreview caption={caption} hashtags={hashtags} link={postLink} services={previewServices} imageUrl={imageUrl} />
          </aside>
        </div>
      )}
    </Modal>
  );
}

function WhenOption({
  checked,
  onSelect,
  icon,
  children,
}: {
  checked: boolean;
  onSelect: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      onClick={onSelect}
      className={cn(
        "flex flex-1 items-center justify-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium transition-colors [&_svg]:size-3.5",
        checked ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground",
      )}
    >
      {icon}
      {children}
    </button>
  );
}

/** A scheduled post keeps its picture, link and accounts; only its words and time change. */
function ReadOnlyAttachments({ batch }: { batch: SocialBatch }) {
  const scheduled = batch.posts.filter((post) => post.status === "SCHEDULED");
  return (
    <div className="flex flex-col gap-2 rounded-md bg-muted p-2.5 text-xs text-muted-foreground">
      <div className="flex items-center gap-3">
        {batch.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- an admin thumbnail
          <img src={batch.imageUrl} alt="" className="size-12 shrink-0 rounded-sm border border-border bg-white object-cover" />
        ) : null}
        <div className="min-w-0">
          <p>{batch.linkUrl ? <span className="block truncate">Links to {batch.linkUrl}</span> : "No link"}</p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
            Goes to
            {scheduled.map((post) => (
              <span key={post.id} className="inline-flex items-center gap-1 text-foreground">
                <NetworkIcon service={post.service} className="size-3.5" />
                {networkLabel(post.service)}
              </span>
            ))}
          </p>
        </div>
      </div>
      <p>To change the picture, link or accounts, cancel this post and write a new one.</p>
    </div>
  );
}

function ChannelOption({
  channel,
  available,
  blocked,
  checked,
  onChange,
}: {
  channel: SocialDraftChannel;
  available: boolean;
  blocked: string | null;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label
      className={cn(
        "flex items-start gap-2.5 rounded-md border border-border p-2.5 text-sm",
        available ? "cursor-pointer" : "bg-muted",
      )}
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
          {networkLabel(channel.service)}
          <span className="font-normal text-muted-foreground"> · {channel.name}</span>
        </span>
        <ChannelNote channel={channel} blocked={blocked} />
      </span>
    </label>
  );
}

function ChannelNote({ channel, blocked }: { channel: SocialDraftChannel; blocked: string | null }) {
  const note = "block text-xs text-muted-foreground";
  const { previous } = channel;

  if (blocked) return <span className={note}>{blocked}</span>;

  switch (previous?.status) {
    case "SENT":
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
    case "SCHEDULED":
      return (
        <span className={note}>
          Already scheduled{previous.scheduledFor ? ` for ${formatDateTime(previous.scheduledFor)}` : ""}. Change it
          under Social media.
        </span>
      );
    case "SENDING":
    case "PUBLISHING":
      return <span className={note}>Posting now.</span>;
    case "FAILED":
      return <span className="block text-xs text-destructive">Failed last time: {previous.error}</span>;
    case "CANCELLED":
      return <span className={note}>Cancelled last time, before it went out.</span>;
    default:
      return null;
  }
}

function ShareResults({ posts }: { posts: SocialPost[] }) {
  if (!posts.length) {
    return <p className="text-sm text-muted-foreground">Those accounts already have this post, so nothing new was sent.</p>;
  }

  const scheduled = posts.some((post) => post.status === "SCHEDULED");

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
                <a
                  href={post.externalUrl}
                  target="_blank"
                  rel="noopener"
                  aria-label={`View on ${networkLabel(post.service)}`}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <ExternalLinkIcon className="size-4" aria-hidden />
                </a>
              ) : null}
              <SocialStatusBadge status={post.status} />
            </div>
            {post.error ? <p className="mt-1.5 text-xs text-destructive">{post.error}</p> : null}
            {post.status === "SCHEDULED" && post.scheduledFor ? (
              <p className="mt-1.5 text-xs text-muted-foreground">Goes out {formatDateTime(post.scheduledFor)}.</p>
            ) : null}
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">
        {scheduled
          ? "Buffer holds it until its time. Change it, post it now or cancel it under "
          : "Buffer publishes each post within a moment. See the final result, or retry a failed one, under "}
        <Link href="/admin/social" className="font-medium text-primary underline">
          Social media
        </Link>
        .
      </p>
    </div>
  );
}
