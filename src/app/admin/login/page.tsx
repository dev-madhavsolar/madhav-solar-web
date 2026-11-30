"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { FormField } from "@/components/common/form-field";
import { Logo } from "@/components/marketing/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { login } from "@/features/auth/authSlice";
import { RedirectIfAuthed } from "@/features/auth/redirect-if-authed";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const pending = useAppSelector((state) => state.auth.status === "loading");

  const [identifier, setIdentifier] = React.useState("");
  const [password, setPassword] = React.useState("");

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();

    const result = await dispatch(login({ identifier, password }));

    if (login.fulfilled.match(result)) {
      router.replace("/admin");
      return;
    }

    toast.error((result.payload as string) ?? "Sign in failed.");
  }

  return (
    <RedirectIfAuthed>
      <main className="flex min-h-dvh items-center justify-center bg-muted p-4">
        <div className="w-full max-w-sm">
          <div className="mb-6 flex flex-col items-center gap-3 text-center">
            <Logo preload className="h-14 w-auto" />
            <h1 className="text-base font-semibold">Admin panel</h1>
          </div>

          <form onSubmit={onSubmit} className="flex flex-col gap-3 rounded-lg border border-border bg-card p-5 shadow-card">
            <FormField label="Email" htmlFor="identifier" required>
              <Input
                name="identifier"
                type="email"
                autoComplete="username"
                allow="noSpaces"
                value={identifier}
                onChange={(event) => setIdentifier(event.target.value)}
                required
                className="h-10"
              />
            </FormField>

            <FormField label="Password" htmlFor="password" required>
              <Input
                name="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                className="h-10"
              />
            </FormField>

            <Button type="submit" size="lg" className="mt-1 h-10 w-full" disabled={pending}>
              {pending ? "Signing in…" : "Sign in"}
            </Button>
          </form>
        </div>
      </main>
    </RedirectIfAuthed>
  );
}
