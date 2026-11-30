import { AdminShell } from "@/components/layout/admin-shell";
import { RequireAuth } from "@/features/auth/require-auth";

export default function ConsoleLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth>
      <AdminShell>{children}</AdminShell>
    </RequireAuth>
  );
}
