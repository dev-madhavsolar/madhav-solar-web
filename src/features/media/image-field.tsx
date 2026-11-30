"use client";

import * as React from "react";
import { ArrowDownIcon, ArrowUpIcon, ImagePlusIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMutation } from "@/lib/hooks/use-mutation";
import { cn } from "@/lib/utils";
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_IMAGE_BYTES,
  mediaApi,
  type ImageDraft,
} from "./mediaApi";

const ALT_LIMIT = 160;

/** Picks and uploads files, by click or drop. The one upload control in the admin panel. */
function UploadBox({
  label,
  multiple = false,
  baseName,
  onUploaded,
  className,
}: {
  label: string;
  multiple?: boolean;
  baseName?: string;
  onUploaded: (image: ImageDraft) => void;
  className?: string;
}) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const { run } = useMutation();
  const [uploading, setUploading] = React.useState(0);
  const [dragging, setDragging] = React.useState(false);

  async function upload(files: File[]) {
    // One at a time, so several images land in the order they were picked.
    for (const file of files) {
      if (file.size > MAX_IMAGE_BYTES) {
        toast.error(`${file.name} is over the 15 MB limit.`);
        continue;
      }
      setUploading((count) => count + 1);
      const uploaded = await run((token) => mediaApi.upload(token, file, baseName));
      setUploading((count) => count - 1);
      if (uploaded) {
        onUploaded({ ...uploaded, altText: "" });
      }
    }
  }

  return (
    <button
      type="button"
      disabled={uploading > 0}
      onClick={() => inputRef.current?.click()}
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        void upload(Array.from(event.dataTransfer.files));
      }}
      className={cn(
        "flex w-full flex-col items-center justify-center gap-1.5 rounded-md border border-dashed border-input bg-muted p-4 text-sm text-muted-foreground transition-colors duration-(--duration-fast) hover:border-primary hover:text-foreground disabled:cursor-wait disabled:opacity-60",
        dragging && "border-primary bg-accent",
        className,
      )}
    >
      <ImagePlusIcon className="size-5" aria-hidden />
      <span className="font-medium">{uploading > 0 ? "Uploading…" : label}</span>
      <span className="text-xs">JPEG, PNG or WebP, up to 15 MB</span>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES}
        multiple={multiple}
        className="hidden"
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = "";
          void upload(files);
        }}
      />
    </button>
  );
}

function ImageRow({
  image,
  index,
  error,
  onAltChange,
  onRemove,
  controls,
}: {
  image: ImageDraft;
  index: string;
  error?: string;
  onAltChange: (altText: string) => void;
  onRemove: () => void;
  controls?: React.ReactNode;
}) {
  const id = `alt-${index}`;
  return (
    <div className="flex gap-3 rounded-md border border-border bg-card p-2.5">
      {/* eslint-disable-next-line @next/next/no-img-element -- an admin preview of a fresh upload */}
      <img src={image.url} alt="" className="size-20 shrink-0 rounded-sm border border-border bg-white object-contain" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <label htmlFor={id} className="flex items-baseline justify-between gap-2 text-xs font-medium text-muted-foreground">
          <span>
            Alt text <span className="text-destructive">*</span>
          </span>
          <span className="tabular font-normal">
            {image.altText.length}/{ALT_LIMIT}
          </span>
        </label>
        <Input
          id={id}
          value={image.altText}
          maxLength={ALT_LIMIT}
          onChange={(event) => onAltChange(event.target.value)}
          placeholder="What the picture shows, e.g. Black nylon 180° sprinkler on a solar panel"
          aria-invalid={error ? true : undefined}
        />
        {error ? <p className="text-xs text-destructive">{error}</p> : null}
        <div className="mt-auto flex items-center gap-1 pt-1">
          {controls}
          <Button variant="ghost" size="sm" onClick={onRemove} className="ml-auto text-destructive">
            <Trash2Icon />
            Remove
          </Button>
        </div>
      </div>
    </div>
  );
}

/** One image with its alt text: a category picture, a blog cover, a gallery photo. */
export function ImageField({
  value,
  onChange,
  baseName,
  error,
  label = "Upload image",
  idPrefix = "image",
}: {
  value: ImageDraft | null;
  onChange: (value: ImageDraft | null) => void;
  /** Words for the public file name, e.g. the record's name. */
  baseName?: string;
  error?: string;
  label?: string;
  idPrefix?: string;
}) {
  if (!value) {
    return <UploadBox label={label} baseName={baseName} onUploaded={onChange} />;
  }

  return (
    <ImageRow
      image={value}
      index={idPrefix}
      error={error}
      onAltChange={(altText) => onChange({ ...value, altText })}
      onRemove={() => onChange(null)}
    />
  );
}

/** Several images in display order, each with its own alt text. The first is the main one. */
export function ImagesField({
  value,
  onChange,
  baseName,
  errors,
  max = 10,
}: {
  value: ImageDraft[];
  onChange: React.Dispatch<React.SetStateAction<ImageDraft[]>>;
  baseName?: string;
  errors?: (string | undefined)[];
  max?: number;
}) {
  function move(index: number, by: number) {
    onChange((images) => {
      const next = [...images];
      const [moved] = next.splice(index, 1);
      next.splice(index + by, 0, moved);
      return next;
    });
  }

  return (
    <div className="flex flex-col gap-2">
      {value.map((image, index) => (
        <ImageRow
          key={image.key}
          image={image}
          index={image.key}
          error={errors?.[index]}
          onAltChange={(altText) =>
            onChange((images) => images.map((other, at) => (at === index ? { ...other, altText } : other)))
          }
          onRemove={() => onChange((images) => images.filter((_, at) => at !== index))}
          controls={
            <>
              {index === 0 ? (
                <span className="rounded-sm bg-accent px-1.5 py-0.5 text-xs font-medium text-accent-foreground">Main image</span>
              ) : (
                <Button variant="ghost" size="sm" onClick={() => move(index, -1)} aria-label="Move up">
                  <ArrowUpIcon />
                </Button>
              )}
              {index < value.length - 1 ? (
                <Button variant="ghost" size="sm" onClick={() => move(index, 1)} aria-label="Move down">
                  <ArrowDownIcon />
                </Button>
              ) : null}
            </>
          }
        />
      ))}
      {value.length < max ? (
        <UploadBox
          label={value.length ? "Add more images" : "Upload images"}
          multiple
          baseName={baseName}
          // Functional, because several uploads finish one after another.
          onUploaded={(image) => onChange((images) => [...images, image])}
        />
      ) : null}
    </div>
  );
}
