"use client";

import { FormField } from "@/components/common/form-field";
import { Input, Textarea } from "@/components/ui/input";
import { SITE_URL } from "@/config/site";
import { cn } from "@/lib/utils";

const TITLE_LIMIT = 60;
const TITLE_MAX = 70;
const DESCRIPTION_LIMIT = 158;
const DESCRIPTION_MAX = 170;

function Counter({ length, limit }: { length: number; limit: number }) {
  return (
    <span className={cn("tabular text-xs", length > limit ? "text-warning" : "text-muted-foreground")}>
      {length}/{limit}
    </span>
  );
}

/**
 * Meta title and description, plus how they will look in a search result. Blank
 * fields fall back to `fallbackTitle` and `fallbackDescription`, which the preview
 * shows, so nobody has to fill these in for a page to have good metadata.
 */
export function SeoFields({
  metaTitle,
  metaDescription,
  onTitleChange,
  onDescriptionChange,
  path,
  fallbackTitle,
  fallbackDescription,
}: {
  metaTitle: string;
  metaDescription: string;
  onTitleChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  path: string;
  fallbackTitle: string;
  fallbackDescription: string;
}) {
  const shownTitle = metaTitle.trim() || fallbackTitle;
  const shownDescription = metaDescription.trim() || fallbackDescription;

  return (
    <fieldset className="flex flex-col gap-3 rounded-md border border-border p-3">
      <legend className="px-1 text-xs font-semibold">Search engine listing (SEO)</legend>

      <div className="rounded-md bg-muted p-3">
        <p className="truncate text-xs text-muted-foreground">
          {SITE_URL}
          {path}
        </p>
        <p className="mt-0.5 line-clamp-1 text-base text-[#1a0dab]">{shownTitle || "Page title"}</p>
        <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">
          {shownDescription || "A short description of the page appears here."}
        </p>
      </div>

      <div className="flex flex-col gap-1">
        <FormField label="Meta title" htmlFor="meta-title" hint="Blank uses the name automatically.">
          <Input
            value={metaTitle}
            maxLength={TITLE_MAX}
            onChange={(event) => onTitleChange(event.target.value)}
          />
        </FormField>
        <div className="text-right">
          <Counter length={metaTitle.length} limit={TITLE_LIMIT} />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <FormField label="Meta description" htmlFor="meta-description" hint="Blank builds one from the description.">
          <Textarea
            rows={2}
            value={metaDescription}
            maxLength={DESCRIPTION_MAX}
            onChange={(event) => onDescriptionChange(event.target.value)}
            className="min-h-14"
          />
        </FormField>
        <div className="text-right">
          <Counter length={metaDescription.length} limit={DESCRIPTION_LIMIT} />
        </div>
      </div>
    </fieldset>
  );
}
