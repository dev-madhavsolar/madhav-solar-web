"use client";

import * as React from "react";
import { ChevronDownIcon } from "lucide-react";
import { badgeVariants, type BadgeProps } from "@/components/ui/badge";
import { useMutation } from "@/lib/hooks/use-mutation";
import { cn } from "@/lib/utils";

export interface InlineStatusOption<T extends string> {
  value: T;
  label: string;
  tone: NonNullable<BadgeProps["tone"]>;
}

interface InlineStatusSelectProps<T extends string> {
  value: T;
  options: InlineStatusOption<T>[];
  /** The control's accessible name, naming the record: "Status for Acme". */
  label: string;
  save: (token: string, value: T) => Promise<unknown>;
  successMessage: (statusLabel: string) => string;
  /** Re-reads the list, whose tabs and counts the change invalidates. */
  onChanged: (value: T) => void;
}

/**
 * A status badge that is also the control for changing it, for table rows.
 * Keyed by the saved status, so a reload that returns a different one remounts
 * this rather than syncing the prop into state from an effect.
 */
export function InlineStatusSelect<T extends string>(props: InlineStatusSelectProps<T>) {
  return <InlineStatusSelectControl key={props.value} {...props} />;
}

function InlineStatusSelectControl<T extends string>({
  value: saved,
  options,
  label,
  save,
  successMessage,
  onChanged,
}: InlineStatusSelectProps<T>) {
  // Its own mutation state, so a save on one row never disables the others.
  const { run, pending } = useMutation();
  // Held locally so the badge changes on pick rather than after the round trip.
  const [value, setValue] = React.useState(saved);

  const current = options.find((option) => option.value === value);

  async function handleChange(next: T) {
    setValue(next);

    const nextLabel = options.find((option) => option.value === next)?.label ?? next;
    const result = await run((token) => save(token, next), {
      successMessage: successMessage(nextLabel),
    });

    if (result === null) {
      // Put the badge back: leaving it would claim a change the server rejected.
      setValue(saved);
      return;
    }

    onChanged(next);
  }

  return (
    <span
      className={cn(
        badgeVariants({ tone: current?.tone }),
        "relative border border-transparent p-0 transition-colors duration-(--duration-fast) ease-(--ease-standard) hover:border-border has-[:focus-visible]:border-primary",
        pending && "opacity-60",
      )}
    >
      <select
        aria-label={label}
        value={value}
        disabled={pending}
        onChange={(event) => void handleChange(event.target.value as T)}
        className="h-6 cursor-pointer appearance-none rounded-md bg-transparent pr-5 pl-1.5 text-xs font-medium text-inherit disabled:cursor-not-allowed [&>option]:bg-card [&>option]:text-foreground"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDownIcon aria-hidden className="pointer-events-none absolute top-1/2 right-1 -translate-y-1/2" />
    </span>
  );
}
