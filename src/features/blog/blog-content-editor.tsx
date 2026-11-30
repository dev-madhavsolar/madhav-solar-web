"use client";

import * as React from "react";
import { EyeIcon, ImagePlusIcon, PencilIcon } from "lucide-react";
import { toast } from "sonner";
import { Markdown } from "@/components/marketing/markdown";
import { Button } from "@/components/ui/button";
import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_BYTES, mediaApi } from "@/features/media/mediaApi";
import { useMutation } from "@/lib/hooks/use-mutation";
import { cn } from "@/lib/utils";

/** Places a block on its own lines, so markdown reads it as a standalone image. */
function insertBlock(text: string, start: number, end: number, block: string) {
  const before = text.slice(0, start);
  const after = text.slice(end);
  const lead = !before || before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n";
  const trail = after.startsWith("\n\n") ? "" : after.startsWith("\n") ? "\n" : "\n\n";
  const inserted = `${lead}${block}${trail}`;
  return { text: before + inserted + after, cursor: before.length + inserted.length };
}

function imagesIn(list: FileList | null | undefined): File[] {
  return Array.from(list ?? []).filter((file) => file.type.startsWith("image/"));
}

/** "rooftop_spray-nozzle.png" → "rooftop spray nozzle", a starting point for alt text. */
function altFromFileName(name: string) {
  return name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").replace(/[[\]]/g, "").trim();
}

/** Markdown with images by button, drop or paste, and a preview as the website will show it. */
export function BlogContentEditor({
  value,
  onChange,
  onUploadingChange,
  invalid,
}: {
  value: string;
  onChange: (value: string) => void;
  onUploadingChange?: (uploading: boolean) => void;
  invalid?: boolean;
}) {
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = React.useState(0);
  const [dragging, setDragging] = React.useState(false);
  const [preview, setPreview] = React.useState(false);
  const { run } = useMutation();

  React.useEffect(() => {
    onUploadingChange?.(uploading > 0);
  }, [uploading, onUploadingChange]);

  function insertAtCursor(block: string) {
    const textarea = textareaRef.current;
    // The DOM value, not the prop: an upload finishes after the author may have kept typing.
    const current = textarea?.value ?? value;
    const start = textarea?.selectionStart ?? current.length;
    const end = textarea?.selectionEnd ?? current.length;
    const next = insertBlock(current, start, end, block);

    onChange(next.text);
    requestAnimationFrame(() => {
      textarea?.focus();
      textarea?.setSelectionRange(next.cursor, next.cursor);
    });
  }

  async function upload(files: File[]) {
    // One at a time, so several dropped images land in the order they were picked.
    for (const file of files) {
      if (file.size > MAX_IMAGE_BYTES) {
        toast.error(`${file.name} is over the 15 MB limit.`);
        continue;
      }
      const alt = altFromFileName(file.name);
      setUploading((count) => count + 1);
      const image = await run((token) => mediaApi.upload(token, file, alt), {
        successMessage: "Image added. Check the description in the [square brackets].",
      });
      setUploading((count) => count - 1);
      if (image) {
        // The website reads w/h to reserve the image's space before it loads.
        insertAtCursor(`![${alt}](${image.url}?w=${image.width}&h=${image.height})`);
      }
    }
  }

  return (
    <div
      className={cn(
        "overflow-hidden rounded-md border border-input bg-card transition-colors duration-(--duration-fast) focus-within:border-primary",
        invalid && "border-destructive",
        dragging && "border-primary bg-accent",
      )}
      onDragOver={(event) => {
        if (event.dataTransfer.types.includes("Files")) {
          event.preventDefault();
          setDragging(true);
        }
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        setDragging(false);
        const files = imagesIn(event.dataTransfer.files);
        if (files.length === 0) return;
        event.preventDefault();
        void upload(files);
      }}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border px-1.5 py-1">
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" disabled={uploading > 0 || preview} onClick={() => fileInputRef.current?.click()}>
            <ImagePlusIcon />
            {uploading > 0 ? "Uploading…" : "Image"}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setPreview((shown) => !shown)} aria-pressed={preview}>
            {preview ? <PencilIcon /> : <EyeIcon />}
            {preview ? "Write" : "Preview"}
          </Button>
        </div>
        <span className="hidden text-xs text-muted-foreground sm:block">
          Markdown: ## heading, **bold**, - list. Paste or drop images here.
        </span>
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED_IMAGE_TYPES}
          multiple
          className="hidden"
          onChange={(event) => {
            const files = imagesIn(event.target.files);
            event.target.value = "";
            void upload(files);
          }}
        />
      </div>

      {preview ? (
        <div className="prose prose-site max-w-none p-4">
          <Markdown content={value || "Nothing written yet."} />
        </div>
      ) : (
        <textarea
          id="post-content"
          ref={textareaRef}
          aria-label="Post content"
          aria-invalid={invalid ? true : undefined}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onPaste={(event) => {
            const files = imagesIn(event.clipboardData.files);
            if (files.length === 0) return;
            event.preventDefault();
            void upload(files);
          }}
          className="block min-h-72 w-full resize-y bg-transparent p-3 font-mono text-sm focus:outline-none"
        />
      )}
    </div>
  );
}
