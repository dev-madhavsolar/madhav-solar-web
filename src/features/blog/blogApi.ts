import { DEFAULT_PAGE_SIZE } from "@/components/common/table-pagination";
import { apiFetch, toQueryString } from "@/lib/api/client";
import type { BlogPost, BlogPostStatus, Paginated } from "@/lib/api/types";
import type { ImageInput } from "@/features/catalog/catalogApi";

export interface BlogPostInput {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover: ImageInput | null;
  author: string;
  tags: string[];
  status: BlogPostStatus;
  metaTitle?: string;
  metaDescription?: string;
}

export const blogApi = {
  list(
    token: string,
    {
      pageSize = DEFAULT_PAGE_SIZE,
      ...rest
    }: { page?: number; pageSize?: number; search?: string; isActive?: boolean; status?: BlogPostStatus } = {},
  ) {
    return apiFetch<Paginated<BlogPost>>(`/admin/blog${toQueryString({ ...rest, pageSize })}`, { token });
  },
  create(token: string, body: BlogPostInput) {
    return apiFetch<BlogPost>("/admin/blog", { method: "POST", token, body });
  },
  update(token: string, id: string, body: Partial<BlogPostInput>) {
    return apiFetch<BlogPost>(`/admin/blog/${id}`, { method: "PATCH", token, body });
  },
  setStatus(token: string, id: string, status: BlogPostStatus) {
    return apiFetch<BlogPost>(`/admin/blog/${id}/status`, { method: "PATCH", token, body: { status } });
  },
  archive(token: string, id: string) {
    return apiFetch<BlogPost>(`/admin/blog/${id}/archive`, { method: "POST", token });
  },
  restore(token: string, id: string) {
    return apiFetch<BlogPost>(`/admin/blog/${id}/restore`, { method: "POST", token });
  },
};
