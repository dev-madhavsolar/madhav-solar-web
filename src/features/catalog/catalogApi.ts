import { DEFAULT_PAGE_SIZE } from "@/components/common/table-pagination";
import { apiFetch, toQueryString } from "@/lib/api/client";
import type { Category, Paginated, Product } from "@/lib/api/types";

export interface ImageInput {
  key: string;
  altText: string;
  width: number;
  height: number;
}

export interface CategoryInput {
  name: string;
  slug: string;
  description: string;
  image: ImageInput | null;
  position: number;
  metaTitle?: string;
  metaDescription?: string;
}

export interface ProductInput {
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  price: number;
  categoryId: string;
  isFeatured: boolean;
  images: ImageInput[];
  metaTitle?: string;
  metaDescription?: string;
}

interface ListQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  isActive?: boolean;
}

export const categoriesApi = {
  list(token: string, { pageSize = DEFAULT_PAGE_SIZE, ...rest }: ListQuery = {}) {
    return apiFetch<Paginated<Category>>(`/admin/categories${toQueryString({ ...rest, pageSize })}`, { token });
  },
  options(token: string) {
    return apiFetch<{ id: string; name: string }[]>("/admin/categories/options", { token });
  },
  create(token: string, body: CategoryInput) {
    return apiFetch<Category>("/admin/categories", { method: "POST", token, body });
  },
  update(token: string, id: string, body: Partial<CategoryInput>) {
    return apiFetch<Category>(`/admin/categories/${id}`, { method: "PATCH", token, body });
  },
  archive(token: string, id: string) {
    return apiFetch<Category>(`/admin/categories/${id}/archive`, { method: "POST", token });
  },
  restore(token: string, id: string) {
    return apiFetch<Category>(`/admin/categories/${id}/restore`, { method: "POST", token });
  },
};

export const productsApi = {
  list(
    token: string,
    { pageSize = DEFAULT_PAGE_SIZE, ...rest }: ListQuery & { categoryId?: string } = {},
  ) {
    return apiFetch<Paginated<Product>>(`/admin/products${toQueryString({ ...rest, pageSize })}`, { token });
  },
  create(token: string, body: ProductInput) {
    return apiFetch<Product>("/admin/products", { method: "POST", token, body });
  },
  update(token: string, id: string, body: Partial<ProductInput>) {
    return apiFetch<Product>(`/admin/products/${id}`, { method: "PATCH", token, body });
  },
  archive(token: string, id: string) {
    return apiFetch<Product>(`/admin/products/${id}/archive`, { method: "POST", token });
  },
  restore(token: string, id: string) {
    return apiFetch<Product>(`/admin/products/${id}/restore`, { method: "POST", token });
  },
};
