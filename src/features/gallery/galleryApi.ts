import { DEFAULT_PAGE_SIZE } from "@/components/common/table-pagination";
import { apiFetch, toQueryString } from "@/lib/api/client";
import type { GalleryItem, Paginated } from "@/lib/api/types";
import type { ImageInput } from "@/features/catalog/catalogApi";

export interface GalleryItemInput {
  title: string;
  caption: string;
  album: string;
  image: ImageInput;
  position: number;
}

export const galleryApi = {
  list(
    token: string,
    { pageSize = DEFAULT_PAGE_SIZE, ...rest }: { page?: number; pageSize?: number; search?: string; isActive?: boolean } = {},
  ) {
    return apiFetch<Paginated<GalleryItem>>(`/admin/gallery${toQueryString({ ...rest, pageSize })}`, { token });
  },
  albums(token: string) {
    return apiFetch<string[]>("/admin/gallery/albums", { token });
  },
  create(token: string, body: GalleryItemInput) {
    return apiFetch<GalleryItem>("/admin/gallery", { method: "POST", token, body });
  },
  update(token: string, id: string, body: Partial<GalleryItemInput>) {
    return apiFetch<GalleryItem>(`/admin/gallery/${id}`, { method: "PATCH", token, body });
  },
  archive(token: string, id: string) {
    return apiFetch<GalleryItem>(`/admin/gallery/${id}/archive`, { method: "POST", token });
  },
  restore(token: string, id: string) {
    return apiFetch<GalleryItem>(`/admin/gallery/${id}/restore`, { method: "POST", token });
  },
};
