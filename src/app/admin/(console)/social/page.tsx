"use client";

import * as React from "react";
import { CalendarClockIcon, ChevronRightIcon, ImageIcon, PlusIcon, RefreshCwIcon, Share2Icon } from "lucide-react";
import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { DEFAULT_PAGE_SIZE, TablePagination } from "@/components/common/table-pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableWrap, Td, Th } from "@/components/ui/table";
import { PostComposer, type ComposerMode } from "@/features/social/post-composer";
import { PostDetails } from "@/features/social/post-details";
import {
  NetworkIcon,
  SOCIAL_NETWORKS,
  SocialStatusBadge,
  batchStatus,
  contentLabel,
  isScheduled,
  networkLabel,
} from "@/features/social/social-labels";
import { socialApi } from "@/features/social/socialApi";
import type { SocialBatch, SocialListFilter, SocialStatus } from "@/lib/api/types";
import { formatDateTime } from "@/lib/format";
import { useApi } from "@/lib/hooks/use-api";
import { cn } from "@/lib/utils";

type Filter = SocialListFilter | "ALL";

const FILTERS: { value: Filter; label: string; empty: string }[] = [
  { value: "ALL", label: "All", empty: "Nothing posted yet" },
  { value: "SCHEDULED", label: "Scheduled", empty: "Nothing scheduled" },
  { value: "SENT", label: "Posted", empty: "Nothing posted yet" },
  { value: "FAILED", label: "Failed", empty: "Nothing has failed" },
  { value: "CANCELLED", label: "Cancelled", empty: "Nothing cancelled" },
];

export default function SocialAdminPage() {
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(DEFAULT_PAGE_SIZE);
  const [filter, setFilter] = React.useState<Filter>("ALL");
  const [composer, setComposer] = React.useState<ComposerMode | null>(null);
  const [details, setDetails] = React.useState<SocialBatch | null>(null);

  const statusFetcher = React.useCallback((token: string) => socialApi.status(token), []);
  const { data: status, reload: reloadStatus } = useApi(statusFetcher);

  const postsFetcher = React.useCallback(
    (token: string) => socialApi.list(token, { page, pageSize, status: filter === "ALL" ? undefined : filter }),
    [page, pageSize, filter],
  );
  const { data: posts, loading, reload: reloadPosts } = useApi(postsFetcher);

  const emptyTitle = FILTERS.find((option) => option.value === filter)?.empty ?? "Nothing here";

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Social media"
        description="Write a post for your accounts, or share a product, blog post or gallery photo with the share button on its row. Everything sent or scheduled appears here."
        actions={
          <>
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
            <Button onClick={() => setComposer({ kind: "new" })}>
              <PlusIcon />
              New post
            </Button>
          </>
        }
      />

      {status ? <Connections status={status} /> : <Skeleton className="h-28 w-full" />}

      <div className="rounded-lg border border-border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2.5">
          <h2 className="text-sm font-semibold">Posts</h2>
          <div role="group" aria-label="Show" className="flex flex-wrap rounded-md border border-border p-0.5">
            {FILTERS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={filter === option.value}
                onClick={() => {
                  setFilter(option.value);
                  setPage(1);
                }}
                className={cn(
                  "rounded-sm px-2 py-1 text-xs font-medium transition-colors duration-(--duration-fast) ease-(--ease-standard)",
                  filter === option.value
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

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
                  <Th>Post</Th>
                  <Th className="hidden md:table-cell">Accounts</Th>
                  <Th className="hidden md:table-cell">When</Th>
                  <Th>Status</Th>
                  <Th>
                    <span className="sr-only">Open</span>
                  </Th>
                </tr>
              </thead>
              <tbody>
                {posts.data.map((batch) => (
                  <BatchRow key={batch.id} batch={batch} onOpen={() => setDetails(batch)} />
                ))}
              </tbody>
            </Table>
          </TableWrap>
        ) : (
          <EmptyState
            icon={Share2Icon}
            title={emptyTitle}
            description={
              filter === "ALL"
                ? "Write a post with New post, or share an item from its row. Posts appear here with their results."
                : "Posts appear here when they reach this state."
            }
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

      {composer ? (
        <PostComposer
          key={composer.kind === "edit" ? composer.batch.id : composer.kind}
          mode={composer}
          onClose={() => setComposer(null)}
          onSaved={reloadPosts}
        />
      ) : null}

      {details ? (
        <PostDetails
          key={details.id}
          batch={details}
          onClose={() => setDetails(null)}
          onChanged={reloadPosts}
          onEdit={(batch) => {
            setDetails(null);
            setComposer({ kind: "edit", batch });
          }}
        />
      ) : null}
    </div>
  );
}

/** When a post went out, or is due to. */
function whenOf(batch: SocialBatch) {
  if (isScheduled(batch) && batch.scheduledFor) return formatDateTime(batch.scheduledFor);
  const sent = batch.posts.map((post) => post.sentAt).filter((value): value is string => Boolean(value)).sort();
  return formatDateTime(sent[0] ?? batch.createdAt);
}

function BatchRow({ batch, onOpen }: { batch: SocialBatch; onOpen: () => void }) {
  const summary = batchStatus(batch);
  const scheduled = isScheduled(batch);

  const accounts = (
    <span className="flex flex-wrap items-center gap-1.5">
      {batch.posts.map((post) => (
        <span
          key={post.id}
          title={`${networkLabel(post.service)}: ${post.channelName}`}
          className={cn(
            "relative flex size-6 items-center justify-center rounded-full border border-border bg-card",
            post.status === "FAILED" && "border-destructive",
            post.status === "CANCELLED" && "opacity-50",
          )}
        >
          <NetworkIcon service={post.service} className="size-3.5" />
          <span className="sr-only">
            {networkLabel(post.service)}: <SocialStatusBadge status={post.status} />
          </span>
        </span>
      ))}
    </span>
  );

  return (
    <tr className="cursor-pointer transition-colors hover:bg-muted" onClick={onOpen}>
      <Td>
        <div className="flex items-start gap-3">
          {batch.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- an admin thumbnail
            <img src={batch.imageUrl} alt="" className="size-10 shrink-0 rounded-sm border border-border bg-white object-cover" />
          ) : (
            <span className="flex size-10 shrink-0 items-center justify-center rounded-sm border border-border bg-muted text-muted-foreground">
              <ImageIcon className="size-4" aria-hidden />
            </span>
          )}
          <div className="min-w-0">
            <p className="line-clamp-2 max-w-md font-medium md:line-clamp-1">{batch.title}</p>
            <p className="line-clamp-1 max-w-md text-xs text-muted-foreground">
              {contentLabel(batch.contentType)}
              {batch.hashtags.length ? ` · ${batch.hashtags.slice(0, 4).map((tag) => `#${tag}`).join(" ")}` : ""}
              {batch.hashtags.length > 4 ? ` +${batch.hashtags.length - 4}` : ""}
            </p>
            {/* On a phone the accounts and time join the post, leaving room for the status. */}
            <div className="mt-1.5 flex flex-col gap-1 text-xs text-muted-foreground md:hidden">
              {accounts}
              <p>{scheduled ? `Scheduled for ${whenOf(batch)}` : whenOf(batch)}</p>
            </div>
          </div>
        </div>
      </Td>
      <Td className="hidden md:table-cell">{accounts}</Td>
      <Td className="hidden whitespace-nowrap text-muted-foreground md:table-cell">
        {scheduled ? (
          <span className="inline-flex items-center gap-1.5 text-foreground">
            <CalendarClockIcon className="size-3.5 text-muted-foreground" aria-hidden />
            {whenOf(batch)}
          </span>
        ) : (
          whenOf(batch)
        )}
      </Td>
      <Td>
        <Badge tone={summary.tone}>{summary.label}</Badge>
      </Td>
      <Td>
        <div className="flex justify-end">
          <Button
            variant="ghost"
            size="icon"
            onClick={(event) => {
              event.stopPropagation();
              onOpen();
            }}
            aria-label={`Open ${batch.title}`}
            title="Open"
          >
            <ChevronRightIcon />
          </Button>
        </div>
      </Td>
    </tr>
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
