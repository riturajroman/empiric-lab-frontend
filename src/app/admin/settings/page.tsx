"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Tag, ShieldCheck } from "lucide-react";
import { adminSettings } from "@/lib/admin-api";
import { Button, Card, Checkbox, Field, Input, PageHeader, Spinner } from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { bustCmsCache } from "@/lib/cms-revalidate";

/**
 * Known SiteSetting keys used elsewhere in the codebase:
 * - gtm.containerId: loaded after the visitor allows optional tracking
 * - SITE_VERIFICATION_GOOGLE / SITE_VERIFICATION_BING: rendered once via root layout metadata.verification
 * - ROBOTS_BLOCK_ALL: read by app/robots.ts to block-all on staging
 * - CONTACT_EMAIL / CONTACT_PHONE: shared site-wide content
 * - COURSE_URL_CHANGE_OTP_EMAIL: email address to receive OTP verification codes for course URL/slug modifications
 */
const TEXT_KEYS: { key: string; label: string; hint?: string }[] = [
  { key: "gtm.containerId", label: "Google Tag Manager Container ID", hint: "e.g. GTM-XXXXXXX — leave blank to disable." },
  { key: "SITE_VERIFICATION_GOOGLE", label: "Google Search Console verification code" },
  { key: "SITE_VERIFICATION_BING", label: "Bing Webmaster verification code" },
  { key: "CONTACT_EMAIL", label: "Public contact email" },
  { key: "CONTACT_PHONE", label: "Public contact phone" },
];

export default function AdminSettingsPage() {
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    adminSettings
      .list()
      .then((settings) => {
        if (cancelled) return;
        setValues(settings);
      })
      .catch((err) => !cancelled && toast.error(errorMessage(err, "Could not load settings.")))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [toast]);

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
        description="Global settings — analytics, verification, course URL security, and site metadata."
      />

      <div className="space-y-6">
        {/* Security & Course URL Management Card */}
        <Card>
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary-50 text-primary-700">
              <ShieldCheck className="size-4.5" />
            </div>
            <div>
              <h3 className="font-heading text-sm font-bold text-slate-900">
                Course URL Management &amp; Security OTP
              </h3>
              <p className="text-xs text-slate-500">
                Protect public course URLs from accidental changes. Changing a course slug requires email OTP verification.
              </p>
            </div>
          </div>

          <div className="mt-4 border-t border-slate-100 pt-4">
            <SettingTextField
              keyName="COURSE_URL_CHANGE_OTP_EMAIL"
              label="Course URL Change Verification Email"
              hint="Email address where 6-digit OTP verification codes will be sent whenever an administrator changes any course URL / slug. If left blank, defaults to public contact email."
              value={(values.COURSE_URL_CHANGE_OTP_EMAIL as string) ?? ""}
              onSave={saveKey}
              saving={savingKey === "COURSE_URL_CHANGE_OTP_EMAIL"}
              canManage={canManage}
              placeholder="e.g. admin@empiriclab.in"
            />
          </div>
        </Card>

        {/* Promo Top Bar & Coupons Quick Link */}
        <Card className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-slate-50/70 border-dashed">
          <div>
            <h3 className="font-heading text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Tag className="size-4 text-primary-700" />
              Promo Top Bar &amp; Checkout Coupons
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Promo top bar settings and all checkout promotional coupons have been moved to the dedicated Coupons &amp; Discounts section.
            </p>
          </div>
          <Link
            href="/admin/coupons"
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary-700 px-4 py-2 text-xs font-bold text-white hover:bg-primary-800 transition shadow-xs self-start sm:self-auto"
          >
            Manage Coupons &amp; Top Bar &rarr;
          </Link>
        </Card>

        {/* General Site Settings */}
        <Card>
          <h3 className="font-heading text-sm font-bold text-slate-900">General &amp; SEO Metadata</h3>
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
      </div>
    </div>
  );
}

function SettingTextField({
  keyName,
  label,
  hint,
  value,
  placeholder,
  onSave,
  saving,
  canManage,
}: {
  keyName: string;
  label: string;
  hint?: string;
  value: string;
  placeholder?: string;
  onSave: (key: string, value: unknown) => Promise<void>;
  saving: boolean;
  canManage: boolean;
}) {
  const [draft, setDraft] = useState(value);
  const [prevValue, setPrevValue] = useState(value);

  if (value !== prevValue) {
    setPrevValue(value);
    setDraft(value);
  }
  return (
    <Field label={label} hint={hint}>
      <div className="flex gap-2">
        <Input
          value={draft}
          placeholder={placeholder}
          onChange={(e) => setDraft(e.target.value)}
          disabled={!canManage}
        />
        {canManage ? (
          <Button
            variant="secondary"
            loading={saving}
            onClick={() => onSave(keyName, draft)}
            disabled={draft === value}
          >
            Save
          </Button>
        ) : null}
      </div>
    </Field>
  );
}
