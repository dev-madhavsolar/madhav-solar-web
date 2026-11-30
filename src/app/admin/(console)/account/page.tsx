"use client";

import * as React from "react";
import { FormField } from "@/components/common/form-field";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authApi } from "@/features/auth/authApi";
import { accessTokenRotated } from "@/features/auth/authSlice";
import { useMutation } from "@/lib/hooks/use-mutation";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";

const MIN_PASSWORD_LENGTH = 8;

export default function AccountPage() {
  const dispatch = useAppDispatch();
  const admin = useAppSelector((state) => state.auth.admin);
  const { run, pending } = useMutation();

  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [errors, setErrors] = React.useState<{ newPassword?: string; confirmPassword?: string }>({});

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();

    const next: typeof errors = {};
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      next.newPassword = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
    }
    if (confirmPassword !== newPassword) {
      next.confirmPassword = "The two passwords don't match.";
    }
    setErrors(next);
    if (Object.keys(next).length) return;

    const result = await run((token) => authApi.changePassword(token, { currentPassword, newPassword }), {
      successMessage: "Password changed.",
    });

    if (result) {
      dispatch(accessTokenRotated(result.accessToken));
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    }
  }

  return (
    <div className="flex max-w-lg flex-col gap-5">
      <PageHeader title="Account" description={admin?.email} />

      <form onSubmit={onSubmit} className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4">
        <h2 className="text-sm font-semibold">Change password</h2>
        <FormField label="Current password" htmlFor="current-password" required>
          <Input
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            required
          />
        </FormField>
        <FormField label="New password" htmlFor="new-password" error={errors.newPassword} hint={`At least ${MIN_PASSWORD_LENGTH} characters.`} required>
          <Input
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            required
          />
        </FormField>
        <FormField label="Confirm new password" htmlFor="confirm-password" error={errors.confirmPassword} required>
          <Input
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            required
          />
        </FormField>
        <Button type="submit" className="w-fit" disabled={pending}>
          {pending ? "Saving…" : "Change password"}
        </Button>
      </form>
    </div>
  );
}
