"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useAppSelector } from "@/lib/store/hooks";

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const hasHydrated = useAppSelector((state) => state.auth.hasHydrated);
  const accessToken = useAppSelector((state) => state.auth.accessToken);

  React.useEffect(() => {
    if (hasHydrated && !accessToken) {
      router.replace("/admin/login");
    }
  }, [hasHydrated, accessToken, router]);

  if (!hasHydrated || !accessToken) {
    return null;
  }

  return <>{children}</>;
}
