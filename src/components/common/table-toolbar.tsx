"use client";

import * as React from "react";
import { SearchIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { ActiveFilter } from "@/lib/api/types";

const FILTERS: { value: ActiveFilter; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "archived", label: "Archived" },
  { value: "all", label: "All" },
];

export function TableToolbar({
  search,
  onSearchChange,
  filter,
  onFilterChange,
  archivedLabel = "Archived",
  placeholder = "Search…",
  children,
}: {
  search: string;
  onSearchChange: (value: string) => void;
  /** Leave both out for a list with nothing to archive, such as a log. */
  filter?: ActiveFilter;
  onFilterChange?: (value: ActiveFilter) => void;
  archivedLabel?: string;
  placeholder?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2 border-b border-border p-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative sm:max-w-xs sm:flex-1">
        <SearchIcon
          className="pointer-events-none absolute left-2 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          className="pl-7"
        />
      </div>

      <div className="flex items-center gap-2 empty:hidden">
        {/* A segmented control rather than a select: three options that are
            switched between constantly deserve one click, not two. */}
        {filter !== undefined && onFilterChange && (
          <div
            role="group"
            aria-label="Filter by status"
            className="flex rounded-md border border-border p-0.5"
          >
            {FILTERS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => onFilterChange(option.value)}
                aria-pressed={filter === option.value}
                className={cn(
                  "rounded-sm px-2 py-1 text-xs font-medium transition-colors duration-(--duration-fast) ease-(--ease-standard)",
                  filter === option.value
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                )}
              >
                {option.value === "archived" ? archivedLabel : option.label}
              </button>
            ))}
          </div>
        )}

        {children}
      </div>
    </div>
  );
}
