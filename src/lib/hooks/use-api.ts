"use client";

import * as React from "react";
import { toast } from "sonner";
import { ApiError } from "@/lib/api/client";
import { useAuthToken } from "@/lib/store/hooks";

interface State<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

interface UseApiResult<T> extends State<T> {
  reload: () => void;
}

/**
 * Runs a token-bound request and tracks its loading/error state.
 *
 * `fetcher` must be memoised by the caller (useCallback) — it is a dependency,
 * so an inline arrow would re-run the request on every render.
 *
 * A 401 is not toasted here: the client's global handler already ends the
 * session and says so once, and a per-call toast would repeat it for every
 * request in flight.
 */
export function useApi<T>(
  fetcher: (token: string) => Promise<T>,
  { toastOnError = true }: { toastOnError?: boolean } = {},
): UseApiResult<T> {
  const token = useAuthToken();
  // One state object rather than three: the effect settles it in a single
  // update from a callback, instead of writing state synchronously as it runs.
  const [state, setState] = React.useState<State<T>>({
    data: null,
    loading: true,
    error: null,
  });
  const [nonce, setNonce] = React.useState(0);

  React.useEffect(() => {
    if (!token) return;

    let cancelled = false;

    fetcher(token)
      .then((result) => {
        if (!cancelled) {
          setState({ data: result, loading: false, error: null });
        }
      })
      .catch((caught: unknown) => {
        if (cancelled) return;

        const message =
          caught instanceof ApiError
            ? caught.message
            : "Something went wrong. Please try again.";

        setState((previous) => ({
          data: previous.data,
          loading: false,
          error: message,
        }));

        if (
          toastOnError &&
          !(caught instanceof ApiError && caught.status === 401)
        ) {
          toast.error(message);
        }
      });

    // Guards against a slow earlier request overwriting a newer one's result.
    return () => {
      cancelled = true;
    };
  }, [token, fetcher, nonce, toastOnError]);

  const reload = React.useCallback(() => {
    setState((previous) => ({ ...previous, loading: true, error: null }));
    setNonce((n) => n + 1);
  }, []);

  return { ...state, reload };
}
