"use client";

import { ArchiveIcon, ArchiveRestoreIcon, ExternalLinkIcon, PencilIcon, Share2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";

/** The action cluster at the end of every admin table row. */
export function RecordActions({
  isActive,
  viewHref,
  onShare,
  onEdit,
  onArchive,
  onRestore,
}: {
  isActive: boolean;
  viewHref?: string;
  /** Leave out for anything a visitor can't see yet, as a post's link would lead nowhere. */
  onShare?: () => void;
  onEdit: () => void;
  onArchive: () => void;
  onRestore: () => void;
}) {
  return (
    <div className="flex items-center justify-end gap-1">
      {viewHref && isActive ? (
        <a
          href={viewHref}
          target="_blank"
          rel="noopener"
          aria-label="View on website"
          title="View on website"
          className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <ExternalLinkIcon className="size-4" aria-hidden />
        </a>
      ) : null}
      {onShare && isActive ? (
        <Button variant="ghost" size="icon" onClick={onShare} aria-label="Share on social media" title="Share on social media">
          <Share2Icon />
        </Button>
      ) : null}
      <Button variant="ghost" size="icon" onClick={onEdit} aria-label="Edit" title="Edit">
        <PencilIcon />
      </Button>
      {isActive ? (
        <Button variant="ghost" size="icon" onClick={onArchive} aria-label="Archive" title="Archive">
          <ArchiveIcon />
        </Button>
      ) : (
        <Button variant="ghost" size="icon" onClick={onRestore} aria-label="Restore" title="Restore">
          <ArchiveRestoreIcon />
        </Button>
      )}
    </div>
  );
}
