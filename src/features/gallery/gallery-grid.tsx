"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "lucide-react";

import type { GalleryItem } from "@/lib/api/types";
import { cn } from "@/lib/utils";

const ALL = "All";
/** Shown from first paint rather than waiting for the scroll observer. */
const ABOVE_FOLD_ITEMS = 3;

export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const albums = [ALL, ...new Set(items.flatMap((item) => (item.album ? [item.album] : [])))];
  const [album, setAlbum] = useState(ALL);
  const visible = album === ALL ? items : items.filter((item) => item.album === album);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const current = openIndex === null ? null : visible[openIndex];

  const open = (index: number) => {
    setOpenIndex(index);
    dialogRef.current?.showModal();
  };

  const close = useCallback(() => {
    dialogRef.current?.close();
    setOpenIndex(null);
  }, []);

  const step = useCallback(
    (by: number) => {
      setOpenIndex((index) =>
        index === null ? null : (index + by + visible.length) % visible.length,
      );
    },
    [visible.length],
  );

  useEffect(() => {
    if (openIndex === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openIndex, step]);

  return (
    <>
      {albums.length > 2 ? (
        <div role="group" aria-label="Filter by album" className="mb-8 flex flex-wrap gap-2">
          {albums.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={album === name}
              onClick={() => setAlbum(name)}
              className={cn(
                "rounded-full border px-4 py-2 text-sm font-medium transition-colors duration-fast",
                album === name
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card hover:border-primary hover:text-primary",
              )}
            >
              {name}
            </button>
          ))}
        </div>
      ) : null}

      <ul className="columns-1 gap-4 sm:columns-2 lg:columns-3">
        {visible.map((item, index) => (
          <li key={item.id} data-reveal={index < ABOVE_FOLD_ITEMS ? undefined : ""} className="mb-4 break-inside-avoid">
            <figure className="group relative overflow-hidden rounded-xl border border-border bg-muted">
              <button
                type="button"
                onClick={() => open(index)}
                aria-label={`Open photo: ${item.title}`}
                className="block w-full cursor-zoom-in"
              >
                <Image
                  src={item.image.url}
                  alt={item.image.alt}
                  width={item.image.width}
                  height={item.image.height}
                  sizes="(min-width: 1024px) 31vw, (min-width: 640px) 47vw, 92vw"
                  {...(index < ABOVE_FOLD_ITEMS ? { loading: "eager" as const, fetchPriority: "high" as const } : {})}
                  className="zoom-on-hover h-auto w-full"
                />
              </button>
              <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/85 to-transparent p-4 pt-10 text-sm font-medium text-on-ink opacity-0 transition-opacity duration-base group-hover:opacity-100 group-focus-within:opacity-100 max-lg:opacity-100">
                {item.title}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        onClose={() => setOpenIndex(null)}
        onClick={(event) => {
          // A click on the dark surround, not on the photo or a button.
          if (event.target === dialogRef.current) close();
        }}
        aria-label={current?.title ?? "Photo"}
        className="m-auto max-h-none max-w-none bg-transparent p-4 backdrop:bg-ink/90"
      >
        {current ? (
          <div className="flex h-[92dvh] w-[92vw] animate-[dialog-in_var(--motion-base)_var(--ease-out-soft)] flex-col items-center justify-center gap-3">
            <div className="relative min-h-0 w-full flex-1">
              <Image
                key={current.id}
                src={current.image.url}
                alt={current.image.alt}
                fill
                sizes="92vw"
                className="object-contain"
              />
            </div>
            <div className="text-center text-on-ink">
              <p className="font-medium">{current.title}</p>
              {current.caption ? <p className="mt-0.5 text-sm text-on-ink-muted">{current.caption}</p> : null}
            </div>
            <button type="button" onClick={close} aria-label="Close" className={`right-2 top-2 ${navButton}`}>
              <XIcon className="size-5" aria-hidden />
            </button>
            {visible.length > 1 ? (
              <>
                <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className={`top-1/2 left-2 -translate-y-1/2 ${navButton}`}>
                  <ChevronLeftIcon className="size-5" aria-hidden />
                </button>
                <button type="button" onClick={() => step(1)} aria-label="Next photo" className={`top-1/2 right-2 -translate-y-1/2 ${navButton}`}>
                  <ChevronRightIcon className="size-5" aria-hidden />
                </button>
              </>
            ) : null}
          </div>
        ) : null}
      </dialog>
    </>
  );
}

const navButton =
  "absolute flex size-11 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition-colors hover:bg-white/25";
