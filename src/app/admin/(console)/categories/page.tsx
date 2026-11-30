"use client";

import * as React from "react";
import { FolderTreeIcon, PlusIcon } from "lucide-react";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { RecordActions } from "@/components/common/record-actions";
import { StatusPill } from "@/components/common/status-pill";
import { DEFAULT_PAGE_SIZE, TablePagination } from "@/components/common/table-pagination";
import { TableToolbar } from "@/components/common/table-toolbar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableWrap, Td, Th } from "@/components/ui/table";
import { categoriesApi } from "@/features/catalog/catalogApi";
import { CategoryFormModal } from "@/features/catalog/category-form-modal";
import { toIsActiveParam, type ActiveFilter, type Category } from "@/lib/api/types";
import { useApi } from "@/lib/hooks/use-api";
import { useDebounced } from "@/lib/hooks/use-debounced";
import { useMutation } from "@/lib/hooks/use-mutation";

export default function CategoriesPage() {
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(DEFAULT_PAGE_SIZE);
  const [search, setSearch] = React.useState("");
  const [filter, setFilter] = React.useState<ActiveFilter>("active");
  const debounced = useDebounced(search);

  const fetcher = React.useCallback(
    (token: string) =>
      categoriesApi.list(token, { page, pageSize, search: debounced, isActive: toIsActiveParam(filter) }),
    [page, pageSize, debounced, filter],
  );
  const { data, loading, reload } = useApi(fetcher);

  const [editing, setEditing] = React.useState<Category | null>(null);
  const [formOpen, setFormOpen] = React.useState(false);
  const [confirming, setConfirming] = React.useState<{ category: Category; action: "archive" | "restore" } | null>(null);
  const { run, pending } = useMutation();

  async function confirmAction() {
    if (!confirming) return;
    const { category, action } = confirming;
    const done = await run(
      (token) => (action === "archive" ? categoriesApi.archive(token, category.id) : categoriesApi.restore(token, category.id)),
      { successMessage: action === "archive" ? "Category archived." : "Category restored." },
    );
    setConfirming(null);
    if (done) reload();
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Categories"
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <PlusIcon />
            New category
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
          placeholder="Search categories…"
        />

        {loading && !data ? (
          <div className="flex flex-col gap-2 p-3">
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton key={index} className="h-12 w-full" />
            ))}
          </div>
        ) : data?.data.length ? (
          <TableWrap>
            <Table>
              <thead>
                <tr>
                  <Th>Category</Th>
                  <Th>Products</Th>
                  <Th>Order</Th>
                  <Th>Status</Th>
                  <Th>
                    <span className="sr-only">Actions</span>
                  </Th>
                </tr>
              </thead>
              <tbody>
                {data.data.map((category) => (
                  <tr key={category.id} className="transition-colors hover:bg-muted">
                    <Td>
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element -- a small admin thumbnail */}
                        <img
                          src={category.image?.url ?? "/images/icon-192.png"}
                          alt=""
                          className="size-10 shrink-0 rounded-sm border border-border bg-white object-contain"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-medium">{category.name}</p>
                          <p className="truncate text-xs text-muted-foreground">/{category.slug}</p>
                        </div>
                      </div>
                    </Td>
                    <Td className="tabular">{category.productCount}</Td>
                    <Td className="tabular">{category.position}</Td>
                    <Td>
                      <StatusPill isActive={category.isActive} />
                    </Td>
                    <Td>
                      <RecordActions
                        isActive={category.isActive}
                        viewHref={`/products/category/${category.slug}`}
                        onEdit={() => {
                          setEditing(category);
                          setFormOpen(true);
                        }}
                        onArchive={() => setConfirming({ category, action: "archive" })}
                        onRestore={() => setConfirming({ category, action: "restore" })}
                      />
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </TableWrap>
        ) : (
          <EmptyState icon={FolderTreeIcon} title="No categories found" />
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

      <CategoryFormModal
        open={formOpen}
        category={editing}
        onClose={() => setFormOpen(false)}
        onSaved={() => {
          setFormOpen(false);
          reload();
        }}
      />

      <ConfirmDialog
        open={Boolean(confirming)}
        tone={confirming?.action === "archive" ? "danger" : "primary"}
        title={confirming?.action === "archive" ? "Archive this category?" : "Restore this category?"}
        description={
          confirming?.action === "archive"
            ? `"${confirming.category.name}" and every product in it leave the website. You can restore it later, and its products return with it.`
            : `"${confirming?.category.name}" and its active products return to the website.`
        }
        confirmLabel={confirming?.action === "archive" ? "Archive category" : "Restore category"}
        busy={pending}
        onConfirm={() => void confirmAction()}
        onCancel={() => setConfirming(null)}
      />
    </div>
  );
}
