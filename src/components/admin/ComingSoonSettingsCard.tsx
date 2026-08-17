"use client";

import { Button, Card, Checkbox, Field, Input, Textarea } from "@/components/admin/ui";

export function ComingSoonSettingsCard({
  value,
  onChange,
  onSave,
  saving,
  disabled,
  hint,
}: {
  value: Record<string, unknown>;
  onChange: (patch: Record<string, unknown>) => void;
  onSave: () => void;
  saving?: boolean;
  disabled?: boolean;
  hint: string;
}) {
  const enabled = value.enabled === true;
  const heading = typeof value.heading === "string" ? value.heading : "";
  const subtext = typeof value.subtext === "string" ? value.subtext : "";
  const ctaLabel = typeof value.ctaLabel === "string" ? value.ctaLabel : "";
  const ctaHref = typeof value.ctaHref === "string" ? value.ctaHref : "";

  return (
    <div className="space-y-6">
      <Card>
        <p className="mb-4 text-sm text-slate-500">{hint}</p>
        <div className="space-y-4">
          <Checkbox
            label="Enable coming soon mode"
            checked={enabled}
            onChange={(e) => onChange({ enabled: e.target.checked })}
            disabled={disabled}
          />
          <Field label="Custom heading">
            <Input
              value={heading}
              placeholder="Coming Soon"
              onChange={(e) => onChange({ heading: e.target.value })}
              disabled={disabled || !enabled}
            />
          </Field>
          <Field label="Custom message">
            <Textarea
              value={subtext}
              placeholder="This page is being updated. Please check back shortly."
              onChange={(e) => onChange({ subtext: e.target.value })}
              disabled={disabled || !enabled}
            />
          </Field>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Optional CTA label">
              <Input
                value={ctaLabel}
                placeholder="Contact Us"
                onChange={(e) => onChange({ ctaLabel: e.target.value })}
                disabled={disabled || !enabled}
              />
            </Field>
            <Field label="Optional CTA link">
              <Input
                value={ctaHref}
                placeholder="/contact-us#enquiry"
                onChange={(e) => onChange({ ctaHref: e.target.value })}
                disabled={disabled || !enabled}
              />
            </Field>
          </div>
        </div>
      </Card>
      {disabled ? null : (
        <Button loading={saving} onClick={onSave}>
          Save coming soon
        </Button>
      )}
    </div>
  );
}
