import { FacebookIcon, GoogleIcon, InstagramIcon, XIcon } from "@/components/marketing/brand-icons";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import type { SocialBatch, SocialContentType, SocialNetwork, SocialPostStatus } from "@/lib/api/types";

export const SOCIAL_NETWORKS: { service: SocialNetwork; label: string; icon: typeof FacebookIcon }[] = [
  { service: "facebook", label: "Facebook", icon: FacebookIcon },
  { service: "instagram", label: "Instagram", icon: InstagramIcon },
  { service: "googlebusiness", label: "Google Business Profile", icon: GoogleIcon },
  { service: "twitter", label: "X (Twitter)", icon: XIcon },
];

export const CONTENT_TYPE_LABELS: Record<SocialContentType, string> = {
  BLOG_POST: "Blog post",
  PRODUCT: "Product",
  GALLERY_ITEM: "Gallery photo",
};

/** What a post is, for the history: the kind of item it shared, or a post of its own. */
export function contentLabel(contentType: SocialContentType | null) {
  return contentType ? CONTENT_TYPE_LABELS[contentType] : "Written post";
}

export function networkLabel(service: SocialNetwork) {
  return SOCIAL_NETWORKS.find((network) => network.service === service)?.label ?? service;
}

export function NetworkIcon({ service, className }: { service: SocialNetwork; className?: string }) {
  const Icon = SOCIAL_NETWORKS.find((network) => network.service === service)?.icon;
  return Icon ? <Icon className={className} /> : null;
}

type Tone = NonNullable<BadgeProps["tone"]>;

const STATUS_BADGES: Record<SocialPostStatus, { label: string; tone: Tone }> = {
  SENDING: { label: "Posting", tone: "info" },
  PUBLISHING: { label: "Posting", tone: "info" },
  SCHEDULED: { label: "Scheduled", tone: "accent" },
  SENT: { label: "Posted", tone: "success" },
  FAILED: { label: "Failed", tone: "danger" },
  CANCELLED: { label: "Cancelled", tone: "neutral" },
};

export function SocialStatusBadge({ status }: { status: SocialPostStatus }) {
  const { label, tone } = STATUS_BADGES[status];
  return <Badge tone={tone}>{label}</Badge>;
}

/** One status for a post across its accounts: whatever most needs the admin's attention. */
export function batchStatus(batch: SocialBatch): { label: string; tone: Tone } {
  const count = (...statuses: SocialPostStatus[]) =>
    batch.posts.filter((post) => statuses.includes(post.status)).length;

  const total = batch.posts.length;
  const failed = count("FAILED");
  const sent = count("SENT");

  if (count("SENDING", "PUBLISHING")) return STATUS_BADGES.PUBLISHING;
  if (count("SCHEDULED")) return STATUS_BADGES.SCHEDULED;
  if (failed === total) return STATUS_BADGES.FAILED;
  if (failed) return { label: `${failed} of ${total} failed`, tone: "danger" };
  if (sent) return STATUS_BADGES.SENT;
  return STATUS_BADGES.CANCELLED;
}

export function isScheduled(batch: SocialBatch) {
  return batch.posts.some((post) => post.status === "SCHEDULED");
}
