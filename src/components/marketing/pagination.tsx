import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/** Pages to show around the current one, with gaps where a run is skipped. */
function pageWindow(page: number, pageCount: number): (number | "gap")[] {
  const pages = new Set([1, pageCount, page, page - 1, page + 1]);
  const sorted = [...pages].filter((value) => value >= 1 && value <= pageCount).sort((a, b) => a - b);

  return sorted.flatMap((value, index) =>
    index > 0 && value - sorted[index - 1] > 1 ? (["gap", value] as const) : ([value] as const),
  );
}

/** Real links rather than buttons, so crawlers can reach every page of the listing. */
export function Pagination({
  page,
  pageCount,
  hrefFor,
}: {
  page: number;
  pageCount: number;
  hrefFor: (page: number) => string;
}) {
  if (pageCount <= 1) return null;

  const itemClass =
    "flex h-10 min-w-10 items-center justify-center rounded-lg border border-border px-2 text-sm font-medium transition-colors hover:border-primary hover:text-primary";

  return (
    <nav aria-label="Pagination" className="mt-10">
      <ul className="flex flex-wrap items-center justify-center gap-1.5">
        {page > 1 ? (
          <li>
            <Link href={hrefFor(page - 1)} rel="prev" aria-label="Previous page" className={itemClass}>
              <ChevronLeftIcon className="size-4" aria-hidden />
            </Link>
          </li>
        ) : null}

        {pageWindow(page, pageCount).map((entry, index) =>
          entry === "gap" ? (
            <li key={`gap-${index}`} aria-hidden className="px-1 text-muted-foreground">
              …
            </li>
          ) : (
            <li key={entry}>
              <Link
                href={hrefFor(entry)}
                aria-current={entry === page ? "page" : undefined}
                aria-label={`Page ${entry}`}
                className={cn(itemClass, entry === page && "border-primary bg-primary text-primary-foreground hover:text-primary-foreground")}
              >
                {entry}
              </Link>
            </li>
          ),
        )}

        {page < pageCount ? (
          <li>
            <Link href={hrefFor(page + 1)} rel="next" aria-label="Next page" className={itemClass}>
              <ChevronRightIcon className="size-4" aria-hidden />
            </Link>
          </li>
        ) : null}
      </ul>
    </nav>
  );
}
