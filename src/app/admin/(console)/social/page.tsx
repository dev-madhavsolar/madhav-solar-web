"use client";

import * as React from "react";
import { ExternalLinkIcon, RefreshCwIcon, RotateCcwIcon, Share2Icon } from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { DEFAULT_PAGE_SIZE, TablePagination } from "@/components/common/table-pagination";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableWrap, Td, Th } from "@/components/ui/table";
import {
  CONTENT_TYPE_LABELS,
  NetworkIcon,
  SOCIAL_NETWORKS,
  SocialStatusBadge,
  networkLabel,
} from "@/features/social/social-labels";
import { socialApi } from "@/features/social/socialApi";
import type { SocialPost, SocialStatus } from "@/lib/api/types";
import { formatDate } from "@/lib/format";
import { useApi } from "@/lib/hooks/use-api";
import { useMutation } from "@/lib/hooks/use-mutation";

export default function SocialAdminPage() {
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(DEFAULT_PAGE_SIZE);

  const statusFetcher = React.useCallback((token: string) => socialApi.status(token), []);
  const { data: status, reload: reloadStatus } = useApi(statusFetcher);

  const postsFetcher = React.useCallback(
    (token: string) => socialApi.list(token, { page, pageSize }),
    [page, pageSize],
  );
  const { data: posts, loading, reload: reloadPosts } = useApi(postsFetcher);

  const { run, pending } = useMutation();

  async function retry(post: SocialPost) {
    const result = await run((token) => socialApi.retry(token, post.id));
    if (!result) return;

    if (result.status === "FAILED") toast.error(result.error ?? "The post did not go out.");
    else toast.success("Sent again.");
    reloadPosts();
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Social media"
        description="Share a product, blog post or gallery photo with the share button on its row. Everything sent appears here."
        actions={
          <Button
            variant="outline"
            onClick={() => {
              reloadStatus();
              reloadPosts();
            }}
          >
            <RefreshCwIcon />
            Refresh
          </Button>
        }
      />

      {status ? <Connections status={status} /> : <Skeleton className="h-28 w-full" />}

      <div className="rounded-lg border border-border bg-card">
        {loading && !posts ? (
          <div className="flex flex-col gap-2 p-3">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-12 w-full" />
            ))}
          </div>
        ) : posts?.data.length ? (
          <TableWrap>
            <Table>
              <thead>
                <tr>
                  <Th>Item</Th>
                  <Th className="hidden md:table-cell">Account</Th>
                  <Th className="hidden md:table-cell">Date</Th>
                  <Th>Status</Th>
                  <Th>
                    <span className="sr-only">Actions</span>
                  </Th>
                </tr>
              </thead>
              <tbody>
                {posts.data.map((post) => (
                  <tr key={post.id} className="transition-colors hover:bg-muted">
                    <Td>
                      <p className="line-clamp-2 max-w-md font-medium md:line-clamp-1">{post.contentTitle}</p>
                      <p className="text-xs text-muted-foreground">{CONTENT_TYPE_LABELS[post.contentType]}</p>
                      {/* On a phone the account and date join the item, leaving room for the status. */}
                      <div className="mt-1 text-xs text-muted-foreground md:hidden">
                        <p className="flex items-center gap-1.5">
                          <NetworkIcon service={post.service} className="size-3.5 shrink-0" />
                          <span className="sr-only">{networkLabel(post.service)}:</span>
                          {post.channelName}
                        </p>
                        <p>{formatDate(post.sentAt ?? post.createdAt)}</p>
                      </div>
                    </Td>
                    <Td className="hidden md:table-cell">
                      <div className="flex items-center gap-2" title={networkLabel(post.service)}>
                        <NetworkIcon service={post.service} className="size-4 shrink-0" />
                        <span className="sr-only">{networkLabel(post.service)}:</span>
                        <span className="line-clamp-1 max-w-48">{post.channelName}</span>
                      </div>
                    </Td>
                    <Td className="hidden whitespace-nowrap text-muted-foreground md:table-cell">
                      {formatDate(post.sentAt ?? post.createdAt)}
                    </Td>
                    <Td>
                      <SocialStatusBadge status={post.status} />
                      {post.error ? <p className="mt-1 max-w-xs text-xs text-destructive">{post.error}</p> : null}
                    </Td>
                    <Td>
                      <div className="flex items-center justify-end gap-1">
                        {post.externalUrl ? (
                          <a
                            href={post.externalUrl}
                            target="_blank"
                            rel="noopener"
                            aria-label={`View on ${networkLabel(post.service)}`}
                            title={`View on ${networkLabel(post.service)}`}
                            className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                          >
                            <ExternalLinkIcon className="size-4" aria-hidden />
                          </a>
                        ) : null}
                        {post.status === "FAILED" ? (
                          <Button
                            variant="ghost"
                            size="icon"
                            disabled={pending}
                            onClick={() => void retry(post)}
                            aria-label="Retry"
                            title="Retry"
                          >
                            <RotateCcwIcon />
                          </Button>
                        ) : null}
                      </div>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </TableWrap>
        ) : (
          <EmptyState
            icon={Share2Icon}
            title="Nothing posted yet"
            description="Posts you send to your social accounts appear here, with their results."
          />
        )}

        {posts?.data.length ? (
          <TablePagination
            page={page}
            pageSize={pageSize}
            total={posts.total}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setPage(1);
            }}
          />
        ) : null}
      </div>
    </div>
  );
}

function Connections({ status }: { status: SocialStatus }) {
  return (
    <section aria-label="Connected accounts" className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4">
      {status.problem ? (
        <div className="rounded-md bg-[color-mix(in_oklch,var(--warning)_12%,transparent)] p-3 text-sm">
          <p className="font-medium">{status.problem}</p>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-muted-foreground">
            <li>
              Create an account at{" "}
              <a href="https://buffer.com" target="_blank" rel="noopener" className="underline">
                buffer.com
              </a>{" "}
              and connect your Facebook Page, Instagram business account, Google Business Profile and X account.
            </li>
            <li>In Buffer, open Settings, then API, and create an API key.</li>
            <li>
              Set <code>BUFFER_API_KEY</code> and <code>PUBLIC_SITE_URL</code> on the API server, then restart it.
            </li>
          </ol>
        </div>
      ) : null}

      <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        {SOCIAL_NETWORKS.map(({ service, label }) => {
          const accounts = status.channels.filter((channel) => channel.service === service);
          const unavailable = accounts.some((account) => !account.isAvailable);

          return (
            <li key={service} className="flex items-start gap-2.5 rounded-md border border-border p-2.5">
              <NetworkIcon service={service} className="mt-0.5 size-4 shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-medium">{label}</p>
                <p className={`line-clamp-2 text-xs ${unavailable ? "text-destructive" : "text-muted-foreground"}`}>
                  {accounts.length
                    ? accounts.map((account) => account.name).join(", ") + (unavailable ? " (reconnect in Buffer)" : "")
                    : "Not connected"}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
