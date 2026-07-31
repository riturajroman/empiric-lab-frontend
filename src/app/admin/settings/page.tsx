"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { adminSettings, type AdminSocialLink } from "@/lib/admin-api";
import { Button, Card, Checkbox, Field, Input, PageHeader, Spinner } from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { bustCmsCache } from "@/lib/cms-revalidate";
import { normalizeSiteCoupon, SITE_COUPON_KEY, type SiteCoupon } from "@/lib/site-coupon";

/**
 * Known SiteSetting keys used elsewhere in the codebase (plan Section 8A/14):
 * - gtm.containerId: injected once in the root layout via next/script (Section 14 integrations)
 * - SITE_VERIFICATION_GOOGLE / SITE_VERIFICATION_BING: rendered once via root layout metadata.verification
 * - ROBOTS_BLOCK_ALL: read by app/robots.ts to block-all on staging (Section 8A)
 * - SITE_COUPON: public promo top bar + claim offer flow
 * - CONTACT_EMAIL / CONTACT_PHONE: shared site-wide content
 */
const TEXT_KEYS: { key: string; label: string; hint?: string }[] = [
  { key: "gtm.containerId", label: "Google Tag Manager Container ID", hint: "e.g. GTM-XXXXXXX — leave blank to disable." },
  { key: "SITE_VERIFICATION_GOOGLE", label: "Google Search Console verification code" },
  { key: "SITE_VERIFICATION_BING", label: "Bing Webmaster verification code" },
  { key: "CONTACT_EMAIL", label: "Public contact email" },
  { key: "CONTACT_PHONE", label: "Public contact phone" },
];

function asCoupon(raw: unknown): SiteCoupon {
  return normalizeSiteCoupon(raw);
}

function toDatetimeLocal(iso: string) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function todayDatetimeLocalMin() {
  return toDatetimeLocal(new Date().toISOString());
}

export default function AdminSettingsPage() {
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [social, setSocial] = useState<AdminSocialLink[]>([]);
  const [newSocial, setNewSocial] = useState({ label: "", href: "", icon: "" });
  const [addingSocial, setAddingSocial] = useState(false);
  const [couponDraft, setCouponDraft] = useState<SiteCoupon>(() => normalizeSiteCoupon(null));

  useEffect(() => {
    let cancelled = false;
    Promise.all([adminSettings.list(), adminSettings.listSocial()])
      .then(([settings, links]) => {
        if (cancelled) return;
        setValues(settings);
        setSocial(links);
        setCouponDraft(asCoupon(settings[SITE_COUPON_KEY]));
      })
      .catch((err) => !cancelled && toast.error(errorMessage(err, "Could not load settings.")))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function saveKey(key: string, value: unknown) {
    setSavingKey(key);
    try {
      await adminSettings.upsert(key, value);
      setValues((prev) => ({ ...prev, [key]: value }));
      bustCmsCache();
      toast.success("Saved.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSavingKey(null);
    }
  }

  async function saveCoupon() {
    if (!couponDraft.code.trim() || !couponDraft.headline.trim()) {
      toast.error("Headline and coupon code are required.");
      return;
    }
    const percent = Math.min(100, Math.max(1, Number(couponDraft.discountPercent) || 0));
    if (!percent) {
      toast.error("Discount percent must be between 1 and 100.");
      return;
    }
    const existing = normalizeSiteCoupon(values[SITE_COUPON_KEY]);
    const payload: SiteCoupon = {
      ...couponDraft,
      headline: couponDraft.headline.trim(),
      message: couponDraft.message.trim(),
      ctaLabel: couponDraft.ctaLabel.trim() || "Claim offer",
      code: couponDraft.code.trim().toUpperCase(),
      discountLabel: couponDraft.discountLabel.trim(),
      discountPercent: percent,
      maxUses: Math.max(0, Math.trunc(Number(couponDraft.maxUses) || 0)),
      usedCount: existing.usedCount,
      startsAt: couponDraft.startsAt.trim(),
      expiresAt: couponDraft.expiresAt.trim(),
    };
    await saveKey(SITE_COUPON_KEY, payload);
    setCouponDraft(payload);
  }

  async function handleAddSocial(e: React.FormEvent) {
    e.preventDefault();
    if (!newSocial.label || !newSocial.href) return;
    setAddingSocial(true);
    try {
      const link = await adminSettings.createSocial(newSocial);
      setSocial((prev) => [...prev, link]);
      setNewSocial({ label: "", href: "", icon: "" });
      toast.success("Added.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setAddingSocial(false);
    }
  }

  async function handleUpdateSocial(id: string, data: Partial<AdminSocialLink>) {
    try {
      const updated = await adminSettings.updateSocial(id, data);
      setSocial((prev) => prev.map((s) => (s.id === id ? updated : s)));
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  async function handleDeleteSocial(id: string) {
    try {
      await adminSettings.deleteSocial(id);
      setSocial((prev) => prev.filter((s) => s.id !== id));
      toast.success("Removed.");
    } catch (err) {
      toast.error(errorMessage(err));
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
      <PageHeader
        title="Site Settings & SEO"
        description="Global settings — analytics, verification, promo coupon bar, and social links."
      />

      <div className="space-y-6">
        <Card>
          <h3 className="font-heading text-sm font-bold text-slate-900">Promo top bar (coupon)</h3>
          <p className="mt-1 text-xs text-slate-500">
            Shown above the main header sitewide. Claim opens login/signup if needed, then reveals the code.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Checkbox
                label="Enable promo top bar"
                checked={couponDraft.enabled}
                disabled={!canManage}
                onChange={(e) => setCouponDraft((p) => ({ ...p, enabled: e.target.checked }))}
              />
            </div>
            <Field label="Headline" hint="e.g. CERTIFICATION SAVINGS ARE LIVE">
              <Input
                value={couponDraft.headline}
                disabled={!canManage}
                onChange={(e) => setCouponDraft((p) => ({ ...p, headline: e.target.value }))}
              />
            </Field>
            <Field label="Supporting message">
              <Input
                value={couponDraft.message}
                disabled={!canManage}
                onChange={(e) => setCouponDraft((p) => ({ ...p, message: e.target.value }))}
                placeholder="Save up to 50% on All courses"
              />
            </Field>
            <Field label="CTA button label">
              <Input
                value={couponDraft.ctaLabel}
                disabled={!canManage}
                onChange={(e) => setCouponDraft((p) => ({ ...p, ctaLabel: e.target.value }))}
              />
            </Field>
            <Field label="Coupon code" hint="Shown after claim / login.">
              <Input
                value={couponDraft.code}
                disabled={!canManage}
                onChange={(e) => setCouponDraft((p) => ({ ...p, code: e.target.value }))}
                className="uppercase"
              />
            </Field>
            <Field label="Discount label" hint="Marketing text in the claim modal.">
              <Input
                value={couponDraft.discountLabel}
                disabled={!canManage}
                onChange={(e) => setCouponDraft((p) => ({ ...p, discountLabel: e.target.value }))}
                placeholder="Up to 50% OFF"
              />
            </Field>
            <Field label="Discount percent" hint="Applied at checkout (1–100).">
              <Input
                type="number"
                min={1}
                max={100}
                value={couponDraft.discountPercent || ""}
                disabled={!canManage}
                onChange={(e) =>
                  setCouponDraft((p) => ({ ...p, discountPercent: Number(e.target.value) || 0 }))
                }
              />
            </Field>
            <Field label="Max uses" hint="0 = unlimited. Counts successful paid checkouts only.">
              <Input
                type="number"
                min={0}
                value={couponDraft.maxUses}
                disabled={!canManage}
                onChange={(e) =>
                  setCouponDraft((p) => ({ ...p, maxUses: Math.max(0, Number(e.target.value) || 0) }))
                }
              />
            </Field>
            <Field label="Used count" hint="Updated automatically when orders are paid.">
              <Input value={String(couponDraft.usedCount)} disabled />
            </Field>
            <Field label="Starts at" hint="Block past dates. Blank = active immediately.">
              <Input
                type="datetime-local"
                min={todayDatetimeLocalMin()}
                value={toDatetimeLocal(couponDraft.startsAt)}
                disabled={!canManage}
                onChange={(e) => {
                  const v = e.target.value;
                  setCouponDraft((p) => ({
                    ...p,
                    startsAt: v ? new Date(v).toISOString() : "",
                  }));
                }}
              />
            </Field>
            <Field label="Expires at" hint="Leave blank for no expiry.">
              <Input
                type="datetime-local"
                min={todayDatetimeLocalMin()}
                value={toDatetimeLocal(couponDraft.expiresAt)}
                disabled={!canManage}
                onChange={(e) => {
                  const v = e.target.value;
                  setCouponDraft((p) => ({
                    ...p,
                    expiresAt: v ? new Date(v).toISOString() : "",
                  }));
                }}
              />
            </Field>
          </div>
          {canManage ? (
            <div className="mt-4">
              <Button loading={savingKey === SITE_COUPON_KEY} onClick={() => void saveCoupon()}>
                Save coupon bar
              </Button>
            </div>
          ) : null}
        </Card>

        <Card>
          <h3 className="font-heading text-sm font-bold text-slate-900">General</h3>
          <div className="mt-4 space-y-4">
            {TEXT_KEYS.map((k) => (
              <SettingTextField
                key={k.key}
                keyName={k.key}
                label={k.label}
                hint={k.hint}
                value={(values[k.key] as string) ?? ""}
                onSave={saveKey}
                saving={savingKey === k.key}
                canManage={canManage}
              />
            ))}
            <Field label="Block search engines (staging mode)" hint="When on, robots.txt disallows all crawlers.">
              <Checkbox
                label="Block all crawlers"
                checked={!!values.ROBOTS_BLOCK_ALL}
                disabled={!canManage}
                onChange={(e) => saveKey("ROBOTS_BLOCK_ALL", e.target.checked)}
              />
            </Field>
          </div>
        </Card>

        <Card>
          <h3 className="font-heading text-sm font-bold text-slate-900">Social Links</h3>
          <ul className="mt-3 space-y-2">
            {social.map((s) => (
              <li key={s.id} className="flex items-center gap-2">
                <Input value={s.label} onChange={(e) => handleUpdateSocial(s.id, { label: e.target.value })} disabled={!canManage} placeholder="Label" />
                <Input value={s.href} onChange={(e) => handleUpdateSocial(s.id, { href: e.target.value })} disabled={!canManage} placeholder="URL" />
                <Input value={s.icon ?? ""} onChange={(e) => handleUpdateSocial(s.id, { icon: e.target.value })} disabled={!canManage} placeholder="Icon" className="w-28" />
                {canManage ? (
                  <Button variant="ghost" className="text-red-600 hover:bg-red-50" onClick={() => handleDeleteSocial(s.id)}>
                    <Trash2 className="size-3.5" />
                  </Button>
                ) : null}
              </li>
            ))}
            {social.length === 0 ? <p className="text-sm text-slate-400">No social links yet.</p> : null}
          </ul>
          {canManage ? (
            <form className="mt-4 flex items-end gap-2 border-t border-slate-100 pt-4" onSubmit={handleAddSocial}>
              <Field label="Label">
                <Input value={newSocial.label} onChange={(e) => setNewSocial((p) => ({ ...p, label: e.target.value }))} placeholder="LinkedIn" />
              </Field>
              <Field label="URL">
                <Input value={newSocial.href} onChange={(e) => setNewSocial((p) => ({ ...p, href: e.target.value }))} placeholder="https://linkedin.com/company/..." />
              </Field>
              <Field label="Icon">
                <Input value={newSocial.icon} onChange={(e) => setNewSocial((p) => ({ ...p, icon: e.target.value }))} placeholder="linkedin" className="w-28" />
              </Field>
              <Button type="submit" loading={addingSocial}>
                <Plus className="size-4" /> Add
              </Button>
            </form>
          ) : null}
        </Card>
      </div>
    </div>
  );
}

function SettingTextField({
  keyName,
  label,
  hint,
  value,
  onSave,
  saving,
  canManage,
}: {
  keyName: string;
  label: string;
  hint?: string;
  value: string;
  onSave: (key: string, value: unknown) => Promise<void>;
  saving: boolean;
  canManage: boolean;
}) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  return (
    <Field label={label} hint={hint}>
      <div className="flex gap-2">
        <Input value={draft} onChange={(e) => setDraft(e.target.value)} disabled={!canManage} />
        {canManage ? (
          <Button variant="secondary" loading={saving} onClick={() => onSave(keyName, draft)} disabled={draft === value}>
            Save
          </Button>
        ) : null}
      </div>
    </Field>
  );
}
