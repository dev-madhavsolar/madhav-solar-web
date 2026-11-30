import { FacebookIcon, GoogleIcon, InstagramIcon, XIcon } from "@/components/marketing/brand-icons";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import type { SocialContentType, SocialNetwork, SocialPostStatus } from "@/lib/api/types";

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

export function networkLabel(service: SocialNetwork) {
  return SOCIAL_NETWORKS.find((network) => network.service === service)?.label ?? service;
}

export function NetworkIcon({ service, className }: { service: SocialNetwork; className?: string }) {
  const Icon = SOCIAL_NETWORKS.find((network) => network.service === service)?.icon;
  return Icon ? <Icon className={className} /> : null;
}

const STATUS_BADGES: Record<SocialPostStatus, { label: string; tone: NonNullable<BadgeProps["tone"]> }> = {
  SENDING: { label: "Posting", tone: "info" },
  PUBLISHING: { label: "Posting", tone: "info" },
  SENT: { label: "Posted", tone: "success" },
  FAILED: { label: "Failed", tone: "danger" },
};

export function SocialStatusBadge({ status }: { status: SocialPostStatus }) {
  const { label, tone } = STATUS_BADGES[status];
  return <Badge tone={tone}>{label}</Badge>;
}
