import { DEFAULT_PAGE_SIZE } from "@/components/common/table-pagination";
import { apiFetch, toQueryString } from "@/lib/api/client";
import type { Paginated, SocialDraft, SocialPost, SocialStatus, SocialTarget } from "@/lib/api/types";

export const socialApi = {
  status(token: string) {
    return apiFetch<SocialStatus>("/admin/social/status", { token });
  },
  draft(token: string, target: SocialTarget) {
    return apiFetch<SocialDraft>(`/admin/social/draft${toQueryString({ ...target })}`, { token });
  },
  list(token: string, { page, pageSize = DEFAULT_PAGE_SIZE }: { page?: number; pageSize?: number } = {}) {
    return apiFetch<Paginated<SocialPost>>(`/admin/social/posts${toQueryString({ page, pageSize })}`, { token });
  },
  publish(token: string, body: SocialTarget & { caption: string; channelIds: string[] }) {
    return apiFetch<{ posts: SocialPost[] }>("/admin/social/posts", { method: "POST", token, body });
  },
  retry(token: string, id: string) {
    return apiFetch<SocialPost>(`/admin/social/posts/${id}/retry`, { method: "POST", token });
  },
};
