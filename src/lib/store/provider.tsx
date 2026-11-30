"use client";

import * as React from "react";
import { Provider } from "react-redux";
import { toast } from "sonner";
import { store } from "./store";
import { loadAuth } from "@/features/auth/authStorage";
import { rehydrated, sessionExpired } from "@/features/auth/authSlice";
import { setUnauthorizedHandler } from "@/lib/api/client";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  React.useEffect(() => {
    store.dispatch(rehydrated(loadAuth()));
  }, []);

  React.useEffect(() => {
    setUnauthorizedHandler(() => {
      // A page usually has several requests in flight, so one expired token
      // can surface as several 401s — only the first should act.
      if (!store.getState().auth.accessToken) return;

      store.dispatch(sessionExpired());
      toast.error("Your session has expired. Please sign in again.");
    });

    return () => setUnauthorizedHandler(null);
  }, []);

  return <Provider store={store}>{children}</Provider>;
}
