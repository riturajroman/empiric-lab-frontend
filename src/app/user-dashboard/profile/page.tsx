"use client";

import { useEffect, useState } from "react";
import { userDashboard, type DashboardProfile } from "@/lib/user-dashboard-api";
import { Card, PageHeader, Spinner, Field, Input, Button, Checkbox } from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useUserAuth } from "@/contexts/UserAuthContext";

export default function ProfilePage() {
  const toast = useToast();
  const { refreshProfile } = useUserAuth();
  const [profile, setProfile] = useState<DashboardProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    company: "",
    jobTitle: "",
    emailOptIn: true,
  });

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await userDashboard.getProfile();
        if (!cancelled) {
          setProfile(res);
          setForm({
            name: res.name ?? "",
            phone: res.phone ?? "",
            company: res.company ?? "",
            jobTitle: res.jobTitle ?? "",
            emailOptIn: res.emailOptIn ?? true,
          });
        }
      } catch (err) {
        if (!cancelled) toast.error(errorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await userDashboard.updateProfile({
        name: form.name.trim() || undefined,
        phone: form.phone.trim() || null,
        company: form.company.trim() || null,
        jobTitle: form.jobTitle.trim() || null,
        emailOptIn: form.emailOptIn,
      });
      setProfile(updated);
      await refreshProfile();
      toast.success("Profile updated.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  const incomplete = !(form.name.trim() && form.phone.trim());

  return (
    <div>
      <PageHeader title="Profile" description="Keep your details up to date for faster enrollments and invoices." />

      {incomplete ? (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Complete your name and phone so we can prefill enquiry forms and issue invoices correctly.
        </div>
      ) : null}

      <Card className="max-w-lg">
        <form className="flex flex-col gap-4" onSubmit={handleSave}>
          <Field label="Email">
            <Input value={profile?.email ?? ""} disabled />
          </Field>
          <Field label="Full name">
            <Input
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="Enter your full name"
              required
            />
          </Field>
          <Field label="Phone">
            <Input
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              placeholder="Enter your phone number"
              required
            />
          </Field>
          <Field label="Company">
            <Input
              value={form.company}
              onChange={(e) => setForm((p) => ({ ...p, company: e.target.value }))}
              placeholder="Where you work"
            />
          </Field>
          <Field label="Job title">
            <Input
              value={form.jobTitle}
              onChange={(e) => setForm((p) => ({ ...p, jobTitle: e.target.value }))}
              placeholder="Your role"
            />
          </Field>
          <Checkbox
            label="Email me course updates and offers"
            checked={form.emailOptIn}
            onChange={(e) => setForm((p) => ({ ...p, emailOptIn: e.target.checked }))}
          />
          <Button type="submit" loading={saving} className="self-start">
            Save changes
          </Button>
        </form>
      </Card>
    </div>
  );
}
