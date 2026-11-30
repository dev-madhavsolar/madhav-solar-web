"use client";

import * as React from "react";
import { NewspaperIcon, PlusIcon } from "lucide-react";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { EmptyState } from "@/components/common/empty-state";
import { InlineStatusSelect, type InlineStatusOption } from "@/components/common/inline-status-select";
import { PageHeader } from "@/components/common/page-header";
import { RecordActions } from "@/components/common/record-actions";
import { StatusPill } from "@/components/common/status-pill";
import { DEFAULT_PAGE_SIZE, TablePagination } from "@/components/common/table-pagination";
import { TableToolbar } from "@/components/common/table-toolbar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableWrap, Td, Th } from "@/components/ui/table";
import { BlogFormModal } from "@/features/blog/blog-form-modal";
import { blogApi } from "@/features/blog/blogApi";
import { ShareModal } from "@/features/social/share-modal";
import { useSocialShare } from "@/features/social/use-social-share";
import { toIsActiveParam, type ActiveFilter, type BlogPost, type BlogPostStatus } from "@/lib/api/types";
import { formatDate } from "@/lib/format";
import { useApi } from "@/lib/hooks/use-api";
import { useDebounced } from "@/lib/hooks/use-debounced";
import { useMutation } from "@/lib/hooks/use-mutation";

const STATUS_OPTIONS: InlineStatusOption<BlogPostStatus>[] = [
  { value: "DRAFT", label: "Draft", tone: "warning" },
  { value: "PUBLISHED", label: "Published", tone: "success" },
];

export default function BlogAdminPage() {
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(DEFAULT_PAGE_SIZE);
  const [search, setSearch] = React.useState("");
  const [filter, setFilter] = React.useState<ActiveFilter>("active");
  const debounced = useDebounced(search);

  const fetcher = React.useCallback(
    (token: string) => blogApi.list(token, { page, pageSize, search: debounced, isActive: toIsActiveParam(filter) }),
    [page, pageSize, debounced, filter],
  );
  const { data, loading, reload } = useApi(fetcher);

  const [editing, setEditing] = React.useState<BlogPost | null>(null);
  const [formOpen, setFormOpen] = React.useState(false);
  const [confirming, setConfirming] = React.useState<{ post: BlogPost; action: "archive" | "restore" } | null>(null);
  const { run, pending } = useMutation();
  const social = useSocialShare();

  async function confirmAction() {
    if (!confirming) return;
    const { post, action } = confirming;
    const done = await run(
      (token) => (action === "archive" ? blogApi.archive(token, post.id) : blogApi.restore(token, post.id)),
      { successMessage: action === "archive" ? "Post archived." : "Post restored." },
    );
    setConfirming(null);
    if (done) reload();
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Blog"
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <PlusIcon />
            New post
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
          placeholder="Search posts…"
        />

        {loading && !data ? (
          <div className="flex flex-col gap-2 p-3">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-12 w-full" />
            ))}
          </div>
        ) : data?.data.length ? (
          <TableWrap>
            <Table>
              <thead>
                <tr>
                  <Th>Post</Th>
                  <Th>Published</Th>
                  <Th>Status</Th>
                  <Th>
                    <span className="sr-only">Actions</span>
                  </Th>
                </tr>
              </thead>
              <tbody>
                {data.data.map((post) => (
                  <tr key={post.id} className="transition-colors hover:bg-muted">
                    <Td>
                      <p className="line-clamp-1 max-w-lg font-medium">{post.title}</p>
                      <p className="line-clamp-1 max-w-lg text-xs text-muted-foreground">/blog/{post.slug}</p>
                    </Td>
                    <Td className="whitespace-nowrap text-muted-foreground">
                      {post.publishedAt ? formatDate(post.publishedAt) : "Not yet"}
                    </Td>
                    <Td>
                      {post.isActive ? (
                        <InlineStatusSelect
                          value={post.status}
                          options={STATUS_OPTIONS}
                          label={`Status for ${post.title}`}
                          save={(token, status) => blogApi.setStatus(token, post.id, status)}
                          successMessage={(status) => `Post is now ${status.toLowerCase()}.`}
                          onChanged={(status) => {
                            reload();
                            if (status === "PUBLISHED") social.offer({ contentType: "BLOG_POST", contentId: post.id });
                          }}
                        />
                      ) : (
                        <StatusPill isActive={false} />
                      )}
                    </Td>
                    <Td>
                      <RecordActions
                        isActive={post.isActive}
                        viewHref={post.status === "PUBLISHED" ? `/blog/${post.slug}` : undefined}
                        onShare={
                          post.status === "PUBLISHED"
                            ? () => social.share({ contentType: "BLOG_POST", contentId: post.id })
                            : undefined
                        }
                        onEdit={() => {
                          setEditing(post);
                          setFormOpen(true);
                        }}
                        onArchive={() => setConfirming({ post, action: "archive" })}
                        onRestore={() => setConfirming({ post, action: "restore" })}
                      />
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </TableWrap>
        ) : (
          <EmptyState icon={NewspaperIcon} title="No posts found" />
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

      <BlogFormModal
        open={formOpen}
        post={editing}
        onClose={() => setFormOpen(false)}
        onSaved={(saved) => {
          setFormOpen(false);
          reload();
          // Only the moment it goes public, not every later edit of a published post.
          if (saved.status === "PUBLISHED" && editing?.status !== "PUBLISHED") {
            social.offer({ contentType: "BLOG_POST", contentId: saved.id });
          }
        }}
      />

      <ShareModal target={social.target} onClose={social.close} />

      <ConfirmDialog
        open={Boolean(confirming)}
        tone={confirming?.action === "archive" ? "danger" : "primary"}
        title={confirming?.action === "archive" ? "Archive this post?" : "Restore this post?"}
        description={
          confirming?.action === "archive"
            ? `"${confirming.post.title}" leaves the website. You can restore it later.`
            : `"${confirming?.post.title}" comes back with the status it had.`
        }
        confirmLabel={confirming?.action === "archive" ? "Archive post" : "Restore post"}
        busy={pending}
        onConfirm={() => void confirmAction()}
        onCancel={() => setConfirming(null)}
      />
    </div>
  );
}
