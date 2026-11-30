"use client";

import { FormField } from "@/components/common/form-field";
import { Input } from "@/components/ui/input";
import { slugify } from "@/lib/format";

/**
 * The URL of a record. A new one follows its name until edited by hand; an existing
 * one keeps its address, because a change breaks every link and ranking it has.
 */
export function SlugField({
  value,
  onChange,
  prefix,
  isExisting,
  error,
}: {
  value: string;
  onChange: (value: string) => void;
  prefix: string;
  isExisting: boolean;
  error?: string;
}) {
  return (
    <FormField
      label="URL"
      htmlFor="slug"
      required
      error={error}
      hint={isExisting ? "Changing this breaks existing links and search rankings to this page." : `${prefix}/${value || "…"}`}
    >
      <Input
        value={value}
        maxLength={200}
        onChange={(event) => onChange(event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
        onBlur={() => onChange(slugify(value))}
      />
    </FormField>
  );
}
