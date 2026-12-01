"use client";

import * as React from "react";
import { PlusIcon, XIcon } from "lucide-react";
import { fieldClasses } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { MAX_HASHTAGS, addHashtags, parseHashtags } from "./hashtags";

/**
 * Hashtags as chips. A space, comma or Enter finishes one, so a pasted "#solar #rajkot"
 * becomes two. Backspace in the empty box takes the last one back.
 */
export function HashtagInput({
  id,
  value,
  onChange,
  suggestions,
}: {
  id: string;
  value: string[];
  onChange: (value: string[]) => void;
  suggestions: string[];
}) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [typing, setTyping] = React.useState("");
  const full = value.length >= MAX_HASHTAGS;

  function commit(text: string) {
    const tags = parseHashtags(text);
    if (tags.length) onChange(addHashtags(value, tags));
  }

  function handleChange(text: string) {
    // Everything up to the last separator is finished; the rest is still being typed.
    const lastSeparator = text.search(/[\s,][^\s,]*$/);
    if (lastSeparator === -1) {
      setTyping(text);
      return;
    }
    commit(text.slice(0, lastSeparator));
    setTyping(text.slice(lastSeparator + 1));
  }

  const used = new Set(value.map((tag) => tag.toLowerCase()));
  const offered = suggestions.filter((tag) => !used.has(tag.toLowerCase())).slice(0, 12);

  return (
    <div className="flex flex-col gap-1.5">
      <div
        className={cn(fieldClasses, "flex min-h-8 cursor-text flex-wrap items-center gap-1 py-1 focus-within:border-primary")}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) {
            event.preventDefault();
            inputRef.current?.focus();
          }
        }}
      >
        {value.map((tag, index) => (
          <span
            key={tag}
            className="inline-flex items-center gap-0.5 rounded-sm bg-accent py-0.5 pl-1.5 pr-0.5 text-xs font-medium text-accent-foreground"
          >
            #{tag}
            <button
              type="button"
              onClick={() => onChange(value.filter((_, at) => at !== index))}
              aria-label={`Remove #${tag}`}
              className="rounded-sm p-0.5 hover:bg-background/60"
            >
              <XIcon className="size-3" aria-hidden />
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          id={id}
          value={typing}
          disabled={full}
          onChange={(event) => handleChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              commit(typing);
              setTyping("");
            } else if (event.key === "Backspace" && !typing && value.length) {
              onChange(value.slice(0, -1));
            }
          }}
          onBlur={() => {
            commit(typing);
            setTyping("");
          }}
          placeholder={full ? "" : value.length ? "Add another" : "Type a hashtag, then press Enter"}
          className="h-6 min-w-36 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
        />
      </div>

      <p className="text-xs text-muted-foreground">
        {value.length}/{MAX_HASHTAGS}
        {full ? " · That is the most Instagram allows." : " · Letters, numbers and underscores. Spaces start a new tag."}
      </p>

      {offered.length && !full ? (
        <div className="flex flex-wrap items-center gap-1">
          <span className="mr-0.5 text-xs text-muted-foreground">Suggested:</span>
          {offered.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => onChange(addHashtags(value, [tag]))}
              className="inline-flex items-center gap-0.5 rounded-sm border border-border px-1.5 py-0.5 text-xs text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
            >
              <PlusIcon className="size-3" aria-hidden />#{tag}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
