import * as React from "react";
import { cn } from "@/lib/utils";
import {
  filterInputValue,
  inputDefaults,
  type InputAllow,
} from "@/lib/input-filters";

const fieldClasses =
  "w-full rounded-md border border-input bg-card px-2.5 text-sm text-foreground placeholder:text-muted-foreground transition-colors duration-(--duration-fast) ease-(--ease-standard) focus-visible:border-primary focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-destructive";

export function Input({
  className,
  allow,
  decimals,
  maxLength,
  onChange,
  suffix,
  ...props
}: React.ComponentProps<"input"> & {
  /** What the box accepts; anything else is dropped as it is typed or pasted. */
  allow?: InputAllow;
  /** With `allow="decimal"`: digits kept after the point. */
  decimals?: number;
  /** A unit shown inside the box after the value ("days", "%"). `className` then sizes the whole box. */
  suffix?: React.ReactNode;
}) {
  const handleChange =
    allow === undefined
      ? onChange
      : (event: React.ChangeEvent<HTMLInputElement>) => {
          filterInputValue(event.currentTarget, allow, { decimals, maxLength });
          onChange?.(event);
        };

  const input = (
    <input
      className={
        suffix === undefined
          ? cn(fieldClasses, "h-8", className)
          : // The value sits against its unit, so "7 days" reads as one phrase.
            "h-full min-w-0 flex-1 bg-transparent text-right focus-visible:outline-none"
      }
      {...(allow === undefined ? {} : inputDefaults(allow))}
      {...props}
      // A filtered box clips after cleaning, so a pasted "+91 98765 43210"
      // isn't cut short by the browser before its spaces are dropped.
      maxLength={allow === undefined ? maxLength : undefined}
      onChange={handleChange}
    />
  );

  if (suffix === undefined) return input;

  return (
    <div
      className={cn(
        fieldClasses,
        "flex h-8 cursor-text items-center gap-1.5 focus-within:border-primary has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-50 has-[input[aria-invalid=true]]:border-destructive",
        className,
      )}
      onMouseDown={(event) => {
        // The unit and padding aren't the input, so a click on them focuses it.
        const box = event.currentTarget.querySelector("input");
        if (box && event.target !== box) {
          event.preventDefault();
          box.focus();
        }
      }}
    >
      {input}
      <span className="shrink-0 text-xs text-muted-foreground select-none">{suffix}</span>
    </div>
  );
}

export function Textarea({
  className,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <textarea className={cn(fieldClasses, "min-h-20 py-2", className)} {...props} />
  );
}

export function Select({
  className,
  ...props
}: React.ComponentProps<"select">) {
  return (
    <select className={cn(fieldClasses, "h-8 pr-8", className)} {...props} />
  );
}

export { fieldClasses };
