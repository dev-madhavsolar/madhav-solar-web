import * as React from "react";
import { cn } from "@/lib/utils";

/** Horizontal scroll lives on the wrapper, so a wide table never widens the
 *  page itself on a small screen. `relative` is part of that: without it, a
 *  screen-reader-only heading is positioned against the page, not this box, and
 *  escapes the scroll to widen the page anyway. */
export function TableWrap({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div data-native-wheel className={cn("relative w-full overflow-x-auto", className)} {...props} />
  );
}

export function Table({
  className,
  ...props
}: React.TableHTMLAttributes<HTMLTableElement>) {
  return (
    <table
      className={cn("w-full border-collapse text-left text-sm", className)}
      {...props}
    />
  );
}

export function Th({
  className,
  ...props
}: React.ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      className={cn(
        "whitespace-nowrap border-b border-border bg-secondary/50 px-3 py-2 text-xs font-medium text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

export function Td({
  className,
  ...props
}: React.TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td
      className={cn("border-b border-border px-3 py-2 align-middle", className)}
      {...props}
    />
  );
}

export function Tr({
  className,
  ...props
}: React.HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr
      className={cn(
        "transition-colors duration-(--duration-fast) ease-(--ease-standard) hover:bg-secondary/40",
        className,
      )}
      {...props}
    />
  );
}
