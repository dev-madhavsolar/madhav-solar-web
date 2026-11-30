import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Field-level errors stay inline next to the input. Toasts are for the outcome
 * of a request, not for validation — see CLAUDE.md.
 *
 * `horizontal` puts the label and hint beside a short control (a number, a
 * toggle), for settings lists where a full-width input would be mostly empty.
 */
export function FormField({
  label,
  htmlFor,
  error,
  hint,
  required,
  orientation = "vertical",
  className,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  required?: boolean;
  orientation?: "vertical" | "horizontal";
  className?: string;
  children: React.ReactNode;
}) {
  const horizontal = orientation === "horizontal";
  const errorId = error ? `${htmlFor}-error` : undefined;
  const hintId = hint && (horizontal || !error) ? `${htmlFor}-hint` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;

  const labelNode = (
    <label
      htmlFor={htmlFor}
      className={cn(
        "font-medium",
        horizontal ? "text-sm text-foreground" : "text-xs text-muted-foreground",
      )}
    >
      {label}
      {required && <span className="ml-0.5 text-destructive">*</span>}
    </label>
  );

  // The control owns aria-invalid/aria-describedby, so it is cloned rather
  // than wrapped — a wrapper cannot carry them for it.
  const control = React.isValidElement<Record<string, unknown>>(children)
    ? React.cloneElement(children, {
        id: htmlFor,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": describedBy,
      })
    : children;

  const errorNode = errorId && (
    <p id={errorId} className="text-xs text-destructive">
      {error}
    </p>
  );
  const hintNode = hintId && (
    <p id={hintId} className="text-xs text-muted-foreground">
      {hint}
    </p>
  );

  if (horizontal) {
    return (
      <div
        className={cn(
          "flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-6",
          className,
        )}
      >
        <div className="flex min-w-0 flex-col gap-0.5">
          {labelNode}
          {hintNode}
          {errorNode}
        </div>
        <div className="shrink-0">{control}</div>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {labelNode}
      {control}
      {errorNode ?? hintNode}
    </div>
  );
}
