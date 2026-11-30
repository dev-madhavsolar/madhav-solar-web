"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useAppSelector } from "@/lib/store/hooks";

/** Keeps a signed-in admin off the login page. */
export function RedirectIfAuthed({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const hasHydrated = useAppSelector((state) => state.auth.hasHydrated);
  const accessToken = useAppSelector((state) => state.auth.accessToken);

  React.useEffect(() => {
    if (hasHydrated && accessToken) {
      router.replace("/admin");
    }
  }, [hasHydrated, accessToken, router]);

  if (!hasHydrated || accessToken) {
    return null;
  }

  return <>{children}</>;
}
