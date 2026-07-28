"use client";

import { useEffect, useState } from "react";
import { userDashboard, type DashboardProfile } from "@/lib/user-dashboard-api";
import { Card, PageHeader, Spinner, Field, Input, Button } from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";

export default function ProfilePage() {
  const toast = useToast();
  const [profile, setProfile] = useState<DashboardProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", company: "", jobTitle: "" });

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await userDashboard.getProfile();
        if (!cancelled) {
          setProfile(res);
          setForm({ name: res.name ?? "", phone: res.phone ?? "", company: res.company ?? "", jobTitle: res.jobTitle ?? "" });
        }
      } catch (err) {
        if (!cancelled) toast.error(errorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await userDashboard.updateProfile(form);
      setProfile(updated);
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

  return (
    <div>
      <PageHeader title="Profile" description="Update your personal details." />

      <Card className="max-w-lg">
        <form className="flex flex-col gap-4" onSubmit={handleSave}>
          <Field label="Email">
            <Input value={profile?.email ?? ""} disabled />
          </Field>
          <Field label="Full name">
            <Input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} placeholder="Your full name" />
          </Field>
          <Field label="Phone">
            <Input value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} placeholder="98765 43210" />
          </Field>
          <Field label="Company">
            <Input value={form.company} onChange={(e) => setForm((p) => ({ ...p, company: e.target.value }))} placeholder="Where you work" />
          </Field>
          <Field label="Job title">
            <Input value={form.jobTitle} onChange={(e) => setForm((p) => ({ ...p, jobTitle: e.target.value }))} placeholder="Your role" />
          </Field>
          <Button type="submit" loading={saving} className="self-start">
            Save changes
          </Button>
        </form>
      </Card>
    </div>
  );
}
