"use client";

import { useEffect, useState } from "react";
import { userDashboard, type DashboardProfile } from "@/lib/user-dashboard-api";
import { useUserAuth } from "@/contexts/UserAuthContext";
import { Card, PageHeader, Spinner, Checkbox, Button, Field, Input } from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";

export default function AccountSettingsPage() {
  const toast = useToast();
  const { changePassword } = useUserAuth();
  const [profile, setProfile] = useState<DashboardProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingOptIn, setSavingOptIn] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    let cancelled = false;
    userDashboard
      .getProfile()
      .then((res) => {
        if (!cancelled) setProfile(res);
      })
      .catch((err) => {
        if (!cancelled) toast.error(errorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleToggleOptIn(checked: boolean) {
    setSavingOptIn(true);
    try {
      const updated = await userDashboard.updateProfile({ emailOptIn: checked });
      setProfile(updated);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSavingOptIn(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }
    setSavingPassword(true);
    try {
      await changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      toast.success("Password updated.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSavingPassword(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Account Settings" description="Manage your notification preferences and password." />

      <Card className="max-w-lg">
        <h2 className="font-heading text-sm font-bold text-slate-900">Notifications</h2>
        <div className="mt-3">
          <Checkbox
            label="Send me course updates and promotional emails"
            checked={profile?.emailOptIn ?? true}
            disabled={savingOptIn}
            onChange={(e) => handleToggleOptIn(e.target.checked)}
          />
        </div>
      </Card>

      <Card className="mt-6 max-w-lg">
        <h2 className="font-heading text-sm font-bold text-slate-900">Change password</h2>
        <p className="mt-1.5 text-sm text-slate-600">
          Use a unique password with at least 8 characters, including a letter and a number.
        </p>
        <form className="mt-4 flex flex-col gap-3" onSubmit={handleChangePassword}>
          <Field label="Current password" required>
            <Input
              type="password"
              required
              autoComplete="current-password"
              value={passwordForm.currentPassword}
              onChange={(e) => setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))}
            />
          </Field>
          <Field label="New password" required>
            <Input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={passwordForm.newPassword}
              onChange={(e) => setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))}
            />
          </Field>
          <Field label="Confirm new password" required>
            <Input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={passwordForm.confirmPassword}
              onChange={(e) => setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))}
            />
          </Field>
          <Button type="submit" loading={savingPassword} className="self-start">
            Update password
          </Button>
        </form>
      </Card>
    </div>
  );
}
