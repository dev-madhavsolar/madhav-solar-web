"use client";

import * as React from "react";
import { toast } from "sonner";
import { ApiError } from "@/lib/api/client";
import { useAuthToken } from "@/lib/store/hooks";

/**
 * Runs a token-bound write and reports the outcome as a toast — the one place
 * a mutation's success or failure is surfaced, so no page invents its own
 * banner (see CLAUDE.md).
 *
 * Returns `null` on failure rather than throwing, so callers branch on the
 * result instead of wrapping every call in try/catch.
 */
export function useMutation() {
  const token = useAuthToken();
  const [pending, setPending] = React.useState(false);

  const run = React.useCallback(
    async <T,>(
      action: (token: string) => Promise<T>,
      { successMessage }: { successMessage?: string } = {},
    ): Promise<T | null> => {
      if (!token) return null;

      setPending(true);
      try {
        const result = await action(token);
        if (successMessage) toast.success(successMessage);
        return result;
      } catch (error) {
        // The API's own wording wins; the client has already normalized it to
        // a plain string. A 401 is left to the global handler.
        if (!(error instanceof ApiError && error.status === 401)) {
          toast.error(
            error instanceof ApiError
              ? error.message
              : "Something went wrong. Please try again.",
          );
        }
        return null;
      } finally {
        setPending(false);
      }
    },
    [token],
  );

  return { run, pending };
}
