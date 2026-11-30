import type { Metadata } from "next";
import { Toaster } from "sonner";

import { StoreProvider } from "@/lib/store/provider";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Madhav Admin" },
  robots: { index: false, follow: false, nocache: true },
};

/** Redux and the toaster live here, so public pages never download them. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <StoreProvider>
      {children}
      <Toaster position="top-right" richColors closeButton />
    </StoreProvider>
  );
}
