"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, UserRound, KeyRound, Lock } from "lucide-react";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { deleteMe, clearAccessToken, type AuthUser } from "@/lib/auth-client";
import { ApiRequestError } from "@/lib/api";
import { Button, Field, Input, PageHeader, Select } from "@/components/admin/ui";
import { MediaPickerField } from "@/components/admin/MediaPickerField";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useConfirm, ConfirmDialog } from "@/components/admin/ConfirmDialog";

function AdminProfileForm({
  user,
  updateProfile,
  changePassword,
  logout,
}: {
  user: AuthUser;
  updateProfile: (data: Parameters<ReturnType<typeof useAdminAuth>["updateProfile"]>[0]) => Promise<AuthUser>;
  changePassword: (input: { currentPassword: string; newPassword: string }) => Promise<void>;
  logout: () => Promise<void>;
}) {
  const router = useRouter();
  const toast = useToast();
  const confirmDialog = useConfirm();

  const [form, setForm] = useState(() => ({
    name: user.name ?? "",
    email: user.email ?? "",
    phone: user.phone ?? "",
    company: user.company ?? "",
    jobTitle: user.jobTitle ?? "",
    role: user.role ?? "",
    emailOptIn: user.emailOptIn ?? true,
    avatarMediaId: (user.avatarMediaId ?? "") as string,
    avatarUrl: (user.avatarUrl ?? "") as string,
  }));
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Change Password state
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({
        name: form.name.trim() || undefined,
        phone: form.phone.trim() || null,
        company: form.company.trim() || null,
        jobTitle: form.jobTitle.trim() || null,
        emailOptIn: form.emailOptIn,
        avatarMediaId: form.avatarMediaId || null,
      });
      toast.success("Profile updated.");
    } catch (err) {
      toast.error(errorMessage(err, "Could not update profile."));
    } finally {
      setSaving(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (!passwordForm.currentPassword) {
      toast.error("Please enter your current password.");
      return;
    }
    if (passwordForm.newPassword.length < 8) {
      toast.error("New password must be at least 8 characters.");
      return;
    }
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
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      toast.success("Password updated successfully.");
    } catch (err) {
      toast.error(errorMessage(err, "Could not update password."));
    } finally {
      setSavingPassword(false);
    }
  }

  function handleDelete() {
    confirmDialog.ask(async () => {
      setDeleting(true);
      try {
        await deleteMe();
        clearAccessToken();
        await logout().catch(() => undefined);
        toast.success("Account deleted.");
        router.replace("/admin/login");
      } catch (err) {
        toast.error(
          err instanceof ApiRequestError
            ? err.message
            : "Could not delete account. Promote another Super Admin first if you are the only one.",
        );
      } finally {
        setDeleting(false);
      }
    });
  }

  const canDelete = user.role === "SUPER_ADMIN";

  return (
    <div className="max-w-2xl space-y-8">
      <PageHeader
        title="My Profile & Settings"
        description="View and update your admin account details and permanent password."
      />

      {/* Temporary Password Alert if applicable */}
      {user.mustChangePassword && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950 shadow-xs">
          <KeyRound className="size-5 shrink-0 text-amber-600 mt-0.5" />
          <div className="text-sm">
            <p className="font-bold">Temporary password active</p>
            <p className="mt-0.5 text-amber-800">
              You are currently signed in with a temporary password. Please set your own permanent password below.
            </p>
          </div>
        </div>
      )}

      {/* Profile Overview Card */}
      <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        {form.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={form.avatarUrl}
            alt={form.name || "Avatar"}
            className="size-12 rounded-full object-cover ring-1 ring-slate-200"
          />
        ) : (
          <span className="inline-flex size-12 items-center justify-center rounded-full bg-primary-700/10 text-primary-700">
            <UserRound className="size-6" strokeWidth={2} />
          </span>
        )}
        <div>
          <p className="font-heading text-base font-bold text-slate-900">{form.name || "Admin"}</p>
          <p className="text-sm text-slate-500">{form.email}</p>
          <p className="mt-0.5 text-xs font-semibold tracking-wide text-primary-700 uppercase">
            {form.role === "SUPER_ADMIN" ? "Super Admin" : form.role === "VIEW_ADMIN" ? "View Admin" : form.role}
          </p>
        </div>
      </div>

      {/* Profile Details Form */}
      <form onSubmit={handleSave} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
        <h3 className="font-heading text-base font-bold text-slate-900">Personal Information</h3>
        <MediaPickerField
          label="Profile photo"
          folder="users"
          value={form.avatarMediaId ? { id: form.avatarMediaId, url: form.avatarUrl } : null}
          onChange={(asset) =>
            setForm((p) => ({
              ...p,
              avatarMediaId: asset?.id ?? "",
              avatarUrl: asset?.url || asset?.cloudfrontUrl || "",
            }))
          }
        />

        <Field label="Full name" required>
          <Input
            required
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            placeholder="Your full name"
          />
        </Field>
        <Field label="Email" hint="Used for sign-in — cannot be changed directly here.">
          <Input value={form.email} disabled />
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Phone">
            <Input
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              placeholder="Enter your phone number"
            />
          </Field>
          <Field label="Job title">
            <Input
              value={form.jobTitle}
              onChange={(e) => setForm((p) => ({ ...p, jobTitle: e.target.value }))}
              placeholder="e.g. Learning Advisor"
            />
          </Field>
        </div>
        <Field label="Company">
          <Input
            value={form.company}
            onChange={(e) => setForm((p) => ({ ...p, company: e.target.value }))}
            placeholder="Empiric Management Solutions"
          />
        </Field>
        <Field label="Email updates">
          <Select
            value={form.emailOptIn ? "yes" : "no"}
            onChange={(e) => setForm((p) => ({ ...p, emailOptIn: e.target.value === "yes" }))}
          >
            <option value="yes">Subscribed</option>
            <option value="no">Unsubscribed</option>
          </Select>
        </Field>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Button type="submit" loading={saving}>
            Save profile changes
          </Button>
        </div>
      </form>

      {/* Change Password Form Card */}
      <div id="change-password" className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
        <div className="flex items-center gap-2">
          <Lock className="size-5 text-slate-700" />
          <h3 className="font-heading text-base font-bold text-slate-900">Change Password</h3>
        </div>
        <p className="mt-1 text-sm text-slate-600">
          Replace your current or temporary password with your permanent password. Use at least 8 characters with a mix of letters and numbers.
        </p>

        <form onSubmit={handleChangePassword} className="mt-5 space-y-4">
          <Field label="Current / Temporary password" required>
            <Input
              type="password"
              required
              autoComplete="current-password"
              placeholder="Enter your current or temporary password"
              value={passwordForm.currentPassword}
              onChange={(e) =>
                setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))
              }
            />
          </Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="New permanent password" required>
              <Input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                value={passwordForm.newPassword}
                onChange={(e) =>
                  setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))
                }
              />
            </Field>

            <Field label="Confirm new password" required>
              <Input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="Re-enter new password"
                value={passwordForm.confirmPassword}
                onChange={(e) =>
                  setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))
                }
              />
            </Field>
          </div>

          <div className="pt-2">
            <Button type="submit" loading={savingPassword}>
              Update password
            </Button>
          </div>
        </form>
      </div>

      {canDelete ? (
        <div className="rounded-2xl border border-red-200 bg-red-50/60 p-5 shadow-xs">
          <h3 className="font-heading text-sm font-bold text-red-800">Danger zone</h3>
          <p className="mt-1 text-sm text-red-700/90">
            Delete your Super Admin account only if at least one other Super Admin exists. This signs you out immediately.
          </p>
          <Button
            type="button"
            variant="danger"
            className="mt-4"
            loading={deleting}
            onClick={handleDelete}
          >
            <Trash2 className="size-3.5" /> Delete my account
          </Button>
        </div>
      ) : null}

      <ConfirmDialog
        open={confirmDialog.open}
        title="Delete your Super Admin account?"
        description="This only works when another Super Admin already exists. You will be signed out immediately."
        confirmLabel="Delete permanently"
        destructive
        loading={confirmDialog.loading}
        onConfirm={confirmDialog.confirm}
        onCancel={confirmDialog.cancel}
      />
    </div>
  );
}

export default function AdminProfilePage() {
  const { user, loading, refreshProfile, updateProfile, changePassword, logout } = useAdminAuth();

  useEffect(() => {
    void refreshProfile();
  }, [refreshProfile]);

  if (loading && !user) {
    return <p className="text-sm text-slate-500">Loading profile…</p>;
  }

  if (!user) {
    return <p className="text-sm text-slate-500">Sign in to view your profile.</p>;
  }

  return (
    <AdminProfileForm
      key={user.id}
      user={user}
      updateProfile={updateProfile}
      changePassword={changePassword}
      logout={logout}
    />
  );
}
