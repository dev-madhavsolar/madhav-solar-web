"use client";

import * as React from "react";
import { ImageOffIcon, PackageIcon, PlusIcon, StarIcon } from "lucide-react";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { RecordActions } from "@/components/common/record-actions";
import { StatusPill } from "@/components/common/status-pill";
import { DEFAULT_PAGE_SIZE, TablePagination } from "@/components/common/table-pagination";
import { TableToolbar } from "@/components/common/table-toolbar";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableWrap, Td, Th } from "@/components/ui/table";
import { categoriesApi, productsApi } from "@/features/catalog/catalogApi";
import { ProductFormModal } from "@/features/catalog/product-form-modal";
import { ShareModal } from "@/features/social/share-modal";
import { useSocialShare } from "@/features/social/use-social-share";
import { toIsActiveParam, type ActiveFilter, type Product } from "@/lib/api/types";
import { formatPrice } from "@/lib/format";
import { useApi } from "@/lib/hooks/use-api";
import { useDebounced } from "@/lib/hooks/use-debounced";
import { useMutation } from "@/lib/hooks/use-mutation";

export default function ProductsPage() {
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(DEFAULT_PAGE_SIZE);
  const [search, setSearch] = React.useState("");
  const [filter, setFilter] = React.useState<ActiveFilter>("active");
  const [categoryId, setCategoryId] = React.useState("");
  const debounced = useDebounced(search);

  const fetcher = React.useCallback(
    (token: string) =>
      productsApi.list(token, {
        page,
        pageSize,
        search: debounced,
        isActive: toIsActiveParam(filter),
        categoryId: categoryId || undefined,
      }),
    [page, pageSize, debounced, filter, categoryId],
  );
  const { data, loading, reload } = useApi(fetcher);

  const categoriesFetcher = React.useCallback((token: string) => categoriesApi.options(token), []);
  const { data: categories } = useApi(categoriesFetcher);

  const [editing, setEditing] = React.useState<Product | null>(null);
  const [formOpen, setFormOpen] = React.useState(false);
  const [confirming, setConfirming] = React.useState<{ product: Product; action: "archive" | "restore" } | null>(null);
  const { run, pending } = useMutation();
  const social = useSocialShare();

  async function confirmAction() {
    if (!confirming) return;
    const { product, action } = confirming;
    const done = await run(
      (token) => (action === "archive" ? productsApi.archive(token, product.id) : productsApi.restore(token, product.id)),
      { successMessage: action === "archive" ? "Product archived." : "Product restored." },
    );
    setConfirming(null);
    if (done) reload();
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Products"
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <PlusIcon />
            New product
          </Button>
        }
      />

      <div className="rounded-lg border border-border bg-card">
        <TableToolbar
          search={search}
          onSearchChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          filter={filter}
          onFilterChange={(value) => {
            setFilter(value);
            setPage(1);
          }}
          placeholder="Search products…"
        >
          <Select
            aria-label="Filter by category"
            value={categoryId}
            onChange={(event) => {
              setCategoryId(event.target.value);
              setPage(1);
            }}
            className="w-44"
          >
            <option value="">All categories</option>
            {categories?.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Select>
        </TableToolbar>

        {loading && !data ? (
          <div className="flex flex-col gap-2 p-3">
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="h-12 w-full" />
            ))}
          </div>
        ) : data?.data.length ? (
          <TableWrap>
            <Table>
              <thead>
                <tr>
                  <Th>Product</Th>
                  <Th>Category</Th>
                  <Th className="text-right">Price</Th>
                  <Th>Status</Th>
                  <Th>
                    <span className="sr-only">Actions</span>
                  </Th>
                </tr>
              </thead>
              <tbody>
                {data.data.map((product) => (
                  <tr key={product.id} className="transition-colors hover:bg-muted">
                    <Td>
                      <div className="flex max-w-md items-center gap-3">
                        {product.images[0] ? (
                          // eslint-disable-next-line @next/next/no-img-element -- a small admin thumbnail
                          <img
                            src={product.images[0].url}
                            alt=""
                            className="size-10 shrink-0 rounded-sm border border-border bg-white object-contain"
                          />
                        ) : (
                          <span className="flex size-10 shrink-0 items-center justify-center rounded-sm border border-border text-muted-foreground">
                            <ImageOffIcon className="size-4" aria-label="No image" />
                          </span>
                        )}
                        <p className="line-clamp-2 min-w-0 font-medium">{product.name}</p>
                        {product.isFeatured ? (
                          <StarIcon className="size-3.5 shrink-0 fill-sun text-sun" aria-label="Featured" />
                        ) : null}
                      </div>
                    </Td>
                    <Td className="max-w-48 truncate text-muted-foreground">{product.category.name}</Td>
                    <Td className="tabular text-right font-medium whitespace-nowrap">{formatPrice(product.price)}</Td>
                    <Td>
                      <StatusPill isActive={product.isActive} />
                    </Td>
                    <Td>
                      <RecordActions
                        isActive={product.isActive}
                        viewHref={`/products/${product.slug}`}
                        onShare={() => social.share({ contentType: "PRODUCT", contentId: product.id })}
                        onEdit={() => {
                          setEditing(product);
                          setFormOpen(true);
                        }}
                        onArchive={() => setConfirming({ product, action: "archive" })}
                        onRestore={() => setConfirming({ product, action: "restore" })}
                      />
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </TableWrap>
        ) : (
          <EmptyState icon={PackageIcon} title="No products found" />
        )}

        {data ? (
          <TablePagination
            page={page}
            pageSize={pageSize}
            total={data.total}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setPage(1);
            }}
          />
        ) : null}
      </div>

      <ProductFormModal
        open={formOpen}
        product={editing}
        categories={categories ?? []}
        onClose={() => setFormOpen(false)}
        onSaved={(saved) => {
          setFormOpen(false);
          reload();
          if (!editing) social.offer({ contentType: "PRODUCT", contentId: saved.id });
        }}
      />

      <ShareModal target={social.target} onClose={social.close} />

      <ConfirmDialog
        open={Boolean(confirming)}
        tone={confirming?.action === "archive" ? "danger" : "primary"}
        title={confirming?.action === "archive" ? "Archive this product?" : "Restore this product?"}
        description={
          confirming?.action === "archive"
            ? `"${confirming.product.name}" leaves the website. You can restore it later.`
            : `"${confirming?.product.name}" returns to the website.`
        }
        confirmLabel={confirming?.action === "archive" ? "Archive product" : "Restore product"}
        busy={pending}
        onConfirm={() => void confirmAction()}
        onCancel={() => setConfirming(null)}
      />
    </div>
  );
}
