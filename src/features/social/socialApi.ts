import { DEFAULT_PAGE_SIZE } from "@/components/common/table-pagination";
import { apiFetch, toQueryString } from "@/lib/api/client";
import type {
  Paginated,
  SocialBatch,
  SocialBatchResult,
  SocialDraft,
  SocialListFilter,
  SocialNetworkText,
  SocialPost,
  SocialStatus,
  SocialTarget,
} from "@/lib/api/types";

/** What the admin writes. Every network's text is built from it. */
export interface SocialWriting {
  caption: string;
  /** Without the #. */
  hashtags: string[];
}

export interface NewSocialPost extends SocialWriting, Partial<SocialTarget> {
  /** Chosen when the composer opens, so sending the same post twice posts nothing twice. */
  batchId: string;
  channelIds: string[];
  /** A post written from scratch only: an item links to its own page. */
  link?: string;
  /** A post written from scratch only: an item uses its own picture. */
  image?: { key: string; altText: string };
  /** ISO 8601. Left out, it posts straight away. */
  scheduledFor?: string;
}

export const socialApi = {
  status(token: string) {
    return apiFetch<SocialStatus>("/admin/social/status", { token });
  },
  /** An item's draft, or a blank one when `target` is left out. */
  draft(token: string, target?: SocialTarget) {
    return apiFetch<SocialDraft>(`/admin/social/draft${toQueryString({ ...target })}`, { token });
  },
  preview(token: string, body: SocialWriting & { link: string | null }) {
    return apiFetch<{ networks: SocialNetworkText[] }>("/admin/social/preview", {
      method: "POST",
      token,
      body: { ...body, link: body.link ?? undefined },
    });
  },
  list(
    token: string,
    {
      page,
      pageSize = DEFAULT_PAGE_SIZE,
      status,
    }: { page?: number; pageSize?: number; status?: SocialListFilter } = {},
  ) {
    return apiFetch<Paginated<SocialBatch>>(`/admin/social/posts${toQueryString({ page, pageSize, status })}`, {
      token,
    });
  },
  publish(token: string, body: NewSocialPost) {
    return apiFetch<{ batchId: string; posts: SocialPost[] }>("/admin/social/posts", { method: "POST", token, body });
  },
  retry(token: string, id: string) {
    return apiFetch<SocialPost>(`/admin/social/posts/${id}/retry`, { method: "POST", token });
  },
  updateScheduled(token: string, batchId: string, body: SocialWriting & { scheduledFor: string }) {
    return apiFetch<SocialBatchResult>(`/admin/social/batches/${batchId}`, { method: "PATCH", token, body });
  },
  publishNow(token: string, batchId: string) {
    return apiFetch<SocialBatchResult>(`/admin/social/batches/${batchId}/publish-now`, { method: "POST", token });
  },
  cancel(token: string, batchId: string) {
    return apiFetch<SocialBatchResult>(`/admin/social/batches/${batchId}/cancel`, { method: "POST", token });
  },
};
