"use client";

import { useEffect } from "react";
import { RefreshCwIcon } from "lucide-react";

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="container-site flex min-h-[70dvh] flex-col items-center justify-center gap-4 py-16 text-center">
      <h1 className="text-2xl font-semibold">Something went wrong on our side</h1>
      <p className="max-w-md text-muted-foreground">
        We could not load this page just now. Please try again in a moment.
      </p>
      <button
        type="button"
        onClick={reset}
        className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-5 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        <RefreshCwIcon className="size-4" aria-hidden />
        Try again
      </button>
    </main>
  );
}
