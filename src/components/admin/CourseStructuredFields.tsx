"use client";

import { useState } from "react";
import {
  Archive,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { Button, Field, Input, Select, Textarea } from "@/components/admin/ui";
import { StringListEditor } from "@/components/admin/HomeStructuredFields";
import { IconPickerField } from "@/components/admin/IconPickerField";
import { MediaPickerField } from "@/components/admin/MediaPickerField";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import CmsRichHtml, {
  looksLikeHtml,
  toEditorHtml,
} from "@/components/ui/CmsRichHtml";
import {
  computeEarlyBirdEndDate,
  formatBatchDateRange,
  getDeterministicMaxUsers,
  inferEndDateFromRange,
  inferStartDateFromRange,
  isBatchExpired,
  type CourseBatchOffer,
  type CourseOffer,
} from "@/data/courseOffers";
import { DEFAULT_HERO_METRICS } from "@/data/courseHeroCms";
import type {
  CourseAboutCertificationItem,
  CourseCurriculumModule,
  CourseExamGuideData,
  CourseExamStat,
  CourseFaqItem,
  CourseGlanceRow,
  CourseHighlightItem,
  CourseInfoItem,
  CourseInfoTone,
  CourseObjectiveItem,
  CoursePartnerLogo,
  CoursePricingFeature,
  CourseTestDomain,
  CourseTrustLogo,
  CourseTrustStat,
} from "@/types/courses";

function newId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Per-section Draft/Published switch shown at the top of a course tab.
 * Draft hides the section (and its sticky tab) on the public course page.
 */
export function SectionStatusToggle({
  status,
  onChange,
  disabled,
}: {
  status: "draft" | "published";
  onChange: (next: "draft" | "published") => void;
  disabled?: boolean;
}) {
  const isDraft = status === "draft";
  return (
    <div className="mb-4 flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
      <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        Section status
      </span>
      <div className="flex overflow-hidden rounded-full border border-slate-200 bg-white">
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChange("published")}
          className={`cursor-pointer px-3 py-1 text-xs font-semibold transition ${
            !isDraft
              ? "bg-emerald-600 text-white"
              : "text-slate-500 hover:bg-slate-100"
          }`}
        >
          Published
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChange("draft")}
          className={`cursor-pointer px-3 py-1 text-xs font-semibold transition ${
            isDraft
              ? "bg-amber-500 text-white"
              : "text-slate-500 hover:bg-slate-100"
          }`}
        >
          Draft
        </button>
      </div>
      {isDraft ? (
        <span className="text-xs text-amber-600">
          Hidden from the public course page and its sticky tab.
        </span>
      ) : null}
    </div>
  );
}

/**
 * TipTap only mounts when editing — keeps 20+ FAQ rows from freezing the admin tab.
 * IMPORTANT: must NOT wrap controls in `<Field>` (`<label>`), or clicking "Edit answer"
 * re-activates the newly rendered "Collapse" control and closes the editor instantly.
 */
function LazyRichAnswerField({
  label,
  hint,
  value,
  onChange,
  disabled,
  placeholder,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (html: string) => void;
  disabled?: boolean;
  placeholder: string;
}) {
  const [editing, setEditing] = useState(false);
  // Promote legacy plain / <br> / multi-<p> line lists into real <ul> for TipTap + preview.
  const html = toEditorHtml(value);
  const preview = html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return (
    <div className="block">
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <span className="block text-sm font-semibold text-slate-800">
          {label}
        </span>
        {editing && !disabled ? (
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="cursor-pointer text-xs font-semibold text-slate-600 hover:underline"
          >
            Collapse editor
          </button>
        ) : null}
      </div>

      {disabled ? (
        <CmsRichHtml
          html={html || "<p>—</p>"}
          className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-600"
        />
      ) : editing ? (
        <RichTextEditor
          value={html}
          onChange={(next) => {
            // Persist TipTap output (including paste→list conversion). Don't block
            // when `next === html` — TipTap may re-emit the same normalized list and
            // we still need to replace legacy plain/<br> content in parent state.
            if (next === value) return;
            onChange(next);
          }}
          placeholder={placeholder}
          mediaFolder="courses"
        />
      ) : (
        <>
          <button
            type="button"
            onClick={() => {
              // Persist normalized list HTML when opening, so save/publish keeps bullets.
              if (html && html !== value) onChange(html);
              setEditing(true);
            }}
            className="flex w-full cursor-pointer items-start gap-3 rounded-lg border border-dashed border-slate-300 bg-slate-50/80 px-3.5 py-3 text-left transition hover:border-slate-400 hover:bg-white"
          >
            <Pencil
              className="mt-0.5 size-4 shrink-0 text-slate-400"
              strokeWidth={2}
            />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-slate-800">
                {preview ? "Edit answer" : "Write answer"}
              </span>
              <span className="mt-0.5 block line-clamp-2 text-sm text-slate-500">
                {preview ||
                  "Opens the full TipTap editor (lists, links, images, Tag…)"}
              </span>
            </span>
          </button>
          {html && looksLikeHtml(html) ? (
            <CmsRichHtml
              html={html}
              className="mt-2 max-h-28 overflow-hidden rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 opacity-90"
            />
          ) : null}
        </>
      )}

      {hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
    </div>
  );
}

function asRecordArray(value: unknown): Record<string, unknown>[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (v): v is Record<string, unknown> => Boolean(v) && typeof v === "object",
  );
}

const INFO_TONES: CourseInfoTone[] = ["purple", "orange", "blue", "teal"];

export { StringListEditor };

export function PricingFeaturesEditor({
  value,
  onChange,
  disabled,
}: {
  value: unknown;
  onChange: (next: CoursePricingFeature[]) => void;
  disabled?: boolean;
}) {
  const items: CoursePricingFeature[] = asRecordArray(value).map((v, i) => ({
    id: typeof v.id === "string" && v.id ? v.id : `pf-${i}`,
    icon: typeof v.icon === "string" && v.icon ? v.icon : "lucide:book-open",
    tone: INFO_TONES.includes(v.tone as CourseInfoTone)
      ? (v.tone as CourseInfoTone)
      : "purple",
    label: typeof v.label === "string" ? v.label : "",
  }));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-800">
          Pricing card features
        </span>
        {!disabled ? (
          <Button
            type="button"
            variant="secondary"
            onClick={() =>
              onChange([
                ...items,
                {
                  id: newId("pf"),
                  icon: "lucide:book-open",
                  tone: "purple",
                  label: "",
                },
              ])
            }
          >
            <Plus className="size-3.5" /> Add feature
          </Button>
        ) : null}
      </div>
      <p className="text-xs text-slate-500">
        Left pricing card checklist — not the inquiry form.
      </p>
      {items.length === 0 ? (
        <p className="text-xs text-slate-400">No features yet.</p>
      ) : null}
      {items.map((item, index) => (
        <div key={item.id} className="rounded-xl border border-slate-200 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Feature {index + 1}
            </span>
            {!disabled ? (
              <button
                type="button"
                className="cursor-pointer text-xs font-semibold text-red-600 hover:underline"
                onClick={() => onChange(items.filter((_, i) => i !== index))}
              >
                Remove
              </button>
            ) : null}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Id">
              <Input
                value={item.id}
                disabled={disabled}
                onChange={(e) => {
                  const next = [...items];
                  next[index] = { ...item, id: e.target.value };
                  onChange(next);
                }}
              />
            </Field>
            <div className="sm:col-span-2">
              <IconPickerField
                label="Icon"
                value={item.icon}
                disabled={disabled}
                onChange={(icon) => {
                  const next = [...items];
                  next[index] = { ...item, icon: icon || "lucide:book-open" };
                  onChange(next);
                }}
              />
            </div>
            <Field label="Tone">
              <Select
                value={item.tone}
                disabled={disabled}
                onChange={(e) => {
                  const next = [...items];
                  next[index] = {
                    ...item,
                    tone: e.target.value as CourseInfoTone,
                  };
                  onChange(next);
                }}
              >
                {INFO_TONES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Label" className="sm:col-span-2">
              <Input
                value={item.label}
                disabled={disabled}
                onChange={(e) => {
                  const next = [...items];
                  next[index] = { ...item, label: e.target.value };
                  onChange(next);
                }}
              />
            </Field>
          </div>
        </div>
      ))}
    </div>
  );
}

export function HighlightItemsEditor({
  value,
  onChange,
  disabled,
}: {
  value: unknown;
  onChange: (next: CourseHighlightItem[]) => void;
  disabled?: boolean;
}) {
  const items: CourseHighlightItem[] = asRecordArray(value).map((v, i) => ({
    id: typeof v.id === "string" && v.id ? v.id : `h-${i}`,
    icon: typeof v.icon === "string" && v.icon ? v.icon : "lucide:headset",
    text: typeof v.text === "string" ? v.text : "",
  }));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-800">
          Highlight items
        </span>
        {!disabled ? (
          <Button
            type="button"
            variant="secondary"
            onClick={() =>
              onChange([
                ...items,
                { id: newId("h"), icon: "lucide:headset", text: "" },
              ])
            }
          >
            <Plus className="size-3.5" /> Add item
          </Button>
        ) : null}
      </div>
      {items.map((item, index) => (
        <div key={item.id} className="rounded-xl border border-slate-200 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Item {index + 1}
            </span>
            {!disabled ? (
              <button
                type="button"
                aria-label="Remove"
                className="cursor-pointer rounded-lg p-2 text-red-600 hover:bg-red-50"
                onClick={() => onChange(items.filter((_, i) => i !== index))}
              >
                <Trash2 className="size-4" />
              </button>
            ) : null}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Id">
              <Input
                value={item.id}
                disabled={disabled}
                onChange={(e) => {
                  const next = [...items];
                  next[index] = { ...item, id: e.target.value };
                  onChange(next);
                }}
              />
            </Field>
            <div className="sm:col-span-1">
              <IconPickerField
                label="Icon"
                value={item.icon}
                disabled={disabled}
                onChange={(icon) => {
                  const next = [...items];
                  next[index] = { ...item, icon: icon || "lucide:headset" };
                  onChange(next);
                }}
              />
            </div>
            <Field label="Text" className="sm:col-span-2">
              <Textarea
                value={item.text}
                disabled={disabled}
                onChange={(e) => {
                  const next = [...items];
                  next[index] = { ...item, text: e.target.value };
                  onChange(next);
                }}
              />
            </Field>
          </div>
        </div>
      ))}
    </div>
  );
}

export function GlanceRowsEditor({
  value,
  onChange,
  disabled,
}: {
  value: unknown;
  onChange: (next: CourseGlanceRow[]) => void;
  disabled?: boolean;
}) {
  const items: CourseGlanceRow[] = asRecordArray(value).map((v, i) => ({
    id: typeof v.id === "string" && v.id ? v.id : `glance-${i}`,
    label: typeof v.label === "string" ? v.label : "",
    value: typeof v.value === "string" ? v.value : "",
  }));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-800">
          Glance rows
        </span>
        {!disabled ? (
          <Button
            type="button"
            variant="secondary"
            onClick={() =>
              onChange([
                ...items,
                { id: newId("glance"), label: "", value: "" },
              ])
            }
          >
            <Plus className="size-3.5" /> Add row
          </Button>
        ) : null}
      </div>
      {items.map((item, index) => (
        <div
          key={item.id}
          className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-[1fr_1fr_1fr_auto]"
        >
          <Field label="Id">
            <Input
              value={item.id}
              disabled={disabled}
              onChange={(e) => {
                const next = [...items];
                next[index] = { ...item, id: e.target.value };
                onChange(next);
              }}
            />
          </Field>
          <Field label="Label">
            <Input
              value={item.label}
              disabled={disabled}
              onChange={(e) => {
                const next = [...items];
                next[index] = { ...item, label: e.target.value };
                onChange(next);
              }}
            />
          </Field>
          <Field label="Value">
            <Input
              value={item.value}
              disabled={disabled}
              onChange={(e) => {
                const next = [...items];
                next[index] = { ...item, value: e.target.value };
                onChange(next);
              }}
            />
          </Field>
          {!disabled ? (
            <button
              type="button"
              aria-label="Remove"
              className="mt-6 cursor-pointer self-start rounded-lg p-2 text-red-600 hover:bg-red-50"
              onClick={() => onChange(items.filter((_, i) => i !== index))}
            >
              <Trash2 className="size-4" />
            </button>
          ) : null}
        </div>
      ))}
    </div>
  );
}

export function OverviewFeaturesEditor({
  value,
  onChange,
  disabled,
}: {
  value: unknown;
  onChange: (next: { id: string; icon: string; label: string }[]) => void;
  disabled?: boolean;
}) {
  const items = asRecordArray(value).map((v, i) => ({
    id: typeof v.id === "string" && v.id ? v.id : `f-${i}`,
    icon: typeof v.icon === "string" && v.icon ? v.icon : "lucide:check",
    label: typeof v.label === "string" ? v.label : "",
  }));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-800">
          Overview features
        </span>
        {!disabled ? (
          <Button
            type="button"
            variant="secondary"
            onClick={() =>
              onChange([
                ...items,
                { id: newId("f"), icon: "lucide:check", label: "" },
              ])
            }
          >
            <Plus className="size-3.5" /> Add feature
          </Button>
        ) : null}
      </div>
      {items.map((item, index) => (
        <div key={item.id} className="rounded-xl border border-slate-200 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Feature {index + 1}
            </span>
            {!disabled ? (
              <button
                type="button"
                className="cursor-pointer text-xs font-semibold text-red-600 hover:underline"
                onClick={() => onChange(items.filter((_, i) => i !== index))}
              >
                Remove
              </button>
            ) : null}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Id">
              <Input
                value={item.id}
                disabled={disabled}
                onChange={(e) => {
                  const next = [...items];
                  next[index] = { ...item, id: e.target.value };
                  onChange(next);
                }}
              />
            </Field>
            <IconPickerField
              label="Icon"
              value={item.icon}
              disabled={disabled}
              onChange={(icon) => {
                const next = [...items];
                next[index] = { ...item, icon: icon || "lucide:check" };
                onChange(next);
              }}
            />
            <Field label="Label" className="sm:col-span-2">
              <Input
                value={item.label}
                disabled={disabled}
                onChange={(e) => {
                  const next = [...items];
                  next[index] = { ...item, label: e.target.value };
                  onChange(next);
                }}
              />
            </Field>
          </div>
        </div>
      ))}
    </div>
  );
}

export function CurriculumModulesEditor({
  value,
  onChange,
  disabled,
}: {
  value: unknown;
  onChange: (next: CourseCurriculumModule[]) => void;
  disabled?: boolean;
}) {
  const items: CourseCurriculumModule[] = asRecordArray(value).map((v, i) => ({
    id: typeof v.id === "string" && v.id ? v.id : `mod-${i}`,
    title: typeof v.title === "string" ? v.title : "",
    content: typeof v.content === "string" ? v.content : "",
  }));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-800">
          Curriculum modules
        </span>
        {!disabled ? (
          <Button
            type="button"
            variant="secondary"
            onClick={() =>
              onChange([...items, { id: newId("mod"), title: "", content: "" }])
            }
          >
            <Plus className="size-3.5" /> Add module
          </Button>
        ) : null}
      </div>
      {items.map((item, index) => (
        <div key={item.id} className="rounded-xl border border-slate-200 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Module {index + 1}
            </span>
            {!disabled ? (
              <button
                type="button"
                className="cursor-pointer text-xs font-semibold text-red-600 hover:underline"
                onClick={() => onChange(items.filter((_, i) => i !== index))}
              >
                Remove
              </button>
            ) : null}
          </div>
          <div className="grid grid-cols-1 gap-3">
            <Field label="Id">
              <Input
                value={item.id}
                disabled={disabled}
                onChange={(e) => {
                  const next = [...items];
                  next[index] = { ...item, id: e.target.value };
                  onChange(next);
                }}
              />
            </Field>
            <Field label="Title">
              <Input
                value={item.title}
                disabled={disabled}
                onChange={(e) => {
                  const next = [...items];
                  next[index] = { ...item, title: e.target.value };
                  onChange(next);
                }}
              />
            </Field>
            <LazyRichAnswerField
              label="Answer / content"
              hint="Same TipTap editor as blog Article body — click to open (keeps the page fast with many modules)."
              value={item.content}
              disabled={disabled}
              placeholder="Write the module content…"
              onChange={(html) => {
                const next = [...items];
                next[index] = { ...item, content: html };
                onChange(next);
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function AboutItemsEditor({
  value,
  onChange,
  disabled,
}: {
  value: unknown;
  onChange: (next: CourseAboutCertificationItem[]) => void;
  disabled?: boolean;
}) {
  const items: CourseAboutCertificationItem[] = asRecordArray(value).map(
    (v, i) => ({
      id: typeof v.id === "string" && v.id ? v.id : `about-${i}`,
      title: typeof v.title === "string" ? v.title : "",
      content: typeof v.content === "string" ? v.content : "",
    }),
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-800">
          About items
        </span>
        {!disabled ? (
          <Button
            type="button"
            variant="secondary"
            onClick={() =>
              onChange([
                ...items,
                { id: newId("about"), title: "", content: "" },
              ])
            }
          >
            <Plus className="size-3.5" /> Add item
          </Button>
        ) : null}
      </div>
      {items.map((item, index) => (
        <div key={item.id} className="rounded-xl border border-slate-200 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Item {index + 1}
            </span>
            {!disabled ? (
              <button
                type="button"
                className="cursor-pointer text-xs font-semibold text-red-600 hover:underline"
                onClick={() => onChange(items.filter((_, i) => i !== index))}
              >
                Remove
              </button>
            ) : null}
          </div>
          <div className="grid grid-cols-1 gap-3">
            <Field label="Title">
              <Input
                value={item.title}
                disabled={disabled}
                onChange={(e) => {
                  const next = [...items];
                  next[index] = { ...item, title: e.target.value };
                  onChange(next);
                }}
              />
            </Field>
            <LazyRichAnswerField
              label="Answer / content"
              hint="Same TipTap editor as blog Article body — click to open (keeps the page fast with many items)."
              value={item.content}
              disabled={disabled}
              placeholder="Write the about content…"
              onChange={(html) => {
                const next = [...items];
                next[index] = { ...item, content: html };
                onChange(next);
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function FaqsEditor({
  value,
  onChange,
  disabled,
}: {
  value: unknown;
  onChange: (next: CourseFaqItem[]) => void;
  disabled?: boolean;
}) {
  const items: CourseFaqItem[] = asRecordArray(value).map((v, i) => ({
    id: typeof v.id === "string" && v.id ? v.id : `faq-${i + 1}`,
    question: typeof v.question === "string" ? v.question : "",
    answer: typeof v.answer === "string" ? v.answer : "",
  }));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-800">FAQ items</span>
        {!disabled ? (
          <Button
            type="button"
            variant="secondary"
            onClick={() =>
              onChange([
                ...items,
                { id: newId("faq"), question: "", answer: "" },
              ])
            }
          >
            <Plus className="size-3.5" /> Add FAQ
          </Button>
        ) : null}
      </div>
      {items.length === 0 ? (
        <p className="text-xs text-slate-400">No FAQs yet.</p>
      ) : null}
      {items.map((item, index) => (
        <div key={item.id} className="rounded-xl border border-slate-200 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              FAQ {index + 1}
            </span>
            {!disabled ? (
              <button
                type="button"
                className="cursor-pointer text-xs font-semibold text-red-600 hover:underline"
                onClick={() => onChange(items.filter((_, i) => i !== index))}
              >
                Remove
              </button>
            ) : null}
          </div>
          <div className="grid grid-cols-1 gap-3">
            <Field label="Question">
              <Input
                value={item.question}
                disabled={disabled}
                onChange={(e) => {
                  const next = [...items];
                  next[index] = { ...item, question: e.target.value };
                  onChange(next);
                }}
              />
            </Field>
            <LazyRichAnswerField
              label="Answer"
              hint="Same TipTap editor as blog Article body — click to open (safe with 20+ FAQs)."
              value={item.answer}
              disabled={disabled}
              placeholder="Write the answer…"
              onChange={(html) => {
                const next = [...items];
                next[index] = { ...item, answer: html };
                onChange(next);
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ObjectivesEditor({
  value,
  onChange,
  disabled,
}: {
  value: unknown;
  onChange: (next: CourseObjectiveItem[]) => void;
  disabled?: boolean;
}) {
  const items: CourseObjectiveItem[] = asRecordArray(value).map((v, i) => ({
    id: typeof v.id === "string" && v.id ? v.id : `o-${i}`,
    number:
      typeof v.number === "string" ? v.number : String(i + 1).padStart(2, "0"),
    icon: typeof v.icon === "string" && v.icon ? v.icon : "lucide:lightbulb",
    title: typeof v.title === "string" ? v.title : "",
    description: typeof v.description === "string" ? v.description : "",
  }));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-800">
          Learning objectives
        </span>
        {!disabled ? (
          <Button
            type="button"
            variant="secondary"
            onClick={() =>
              onChange([
                ...items,
                {
                  id: newId("o"),
                  number: String(items.length + 1).padStart(2, "0"),
                  icon: "lucide:lightbulb",
                  title: "",
                  description: "",
                },
              ])
            }
          >
            <Plus className="size-3.5" /> Add objective
          </Button>
        ) : null}
      </div>
      {items.map((item, index) => (
        <div key={item.id} className="rounded-xl border border-slate-200 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Objective {index + 1}
            </span>
            {!disabled ? (
              <button
                type="button"
                className="cursor-pointer text-xs font-semibold text-red-600 hover:underline"
                onClick={() => onChange(items.filter((_, i) => i !== index))}
              >
                Remove
              </button>
            ) : null}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Number">
              <Input
                value={item.number}
                disabled={disabled}
                placeholder="01"
                onChange={(e) => {
                  const next = [...items];
                  next[index] = { ...item, number: e.target.value };
                  onChange(next);
                }}
              />
            </Field>
            <Field label="Title">
              <Input
                value={item.title}
                disabled={disabled}
                onChange={(e) => {
                  const next = [...items];
                  next[index] = { ...item, title: e.target.value };
                  onChange(next);
                }}
              />
            </Field>
            <div className="sm:col-span-2">
              <IconPickerField
                label="Icon"
                value={item.icon}
                disabled={disabled}
                onChange={(icon) => {
                  const next = [...items];
                  next[index] = { ...item, icon: icon || "lucide:lightbulb" };
                  onChange(next);
                }}
              />
            </div>
            <Field label="Description" className="sm:col-span-2">
              <Textarea
                value={item.description}
                disabled={disabled}
                onChange={(e) => {
                  const next = [...items];
                  next[index] = { ...item, description: e.target.value };
                  onChange(next);
                }}
              />
            </Field>
          </div>
        </div>
      ))}
    </div>
  );
}

const EMPTY_EXAM_GUIDE: CourseExamGuideData = {
  badge: "Exam Guide",
  title: "",
  description: "",
  stats: [],
};

export function ExamGuideEditor({
  value,
  onChange,
  disabled,
}: {
  value: unknown;
  onChange: (next: CourseExamGuideData) => void;
  disabled?: boolean;
}) {
  const data: CourseExamGuideData =
    value && typeof value === "object"
      ? {
          ...EMPTY_EXAM_GUIDE,
          ...(value as Partial<CourseExamGuideData>),
          stats: Array.isArray((value as CourseExamGuideData).stats)
            ? (value as CourseExamGuideData).stats
            : [],
        }
      : EMPTY_EXAM_GUIDE;

  const stats: CourseExamStat[] = asRecordArray(data.stats).map((v, i) => ({
    id: typeof v.id === "string" && v.id ? v.id : `stat-${i}`,
    label: typeof v.label === "string" ? v.label : "",
    value: typeof v.value === "string" ? v.value : "",
    hint: typeof v.hint === "string" ? v.hint : "",
  }));

  function setGuide(patch: Partial<CourseExamGuideData>) {
    onChange({ ...data, stats, ...patch });
  }

  function setStats(next: CourseExamStat[]) {
    onChange({ ...data, stats: next });
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Badge">
          <Input
            value={data.badge}
            disabled={disabled}
            onChange={(e) => setGuide({ badge: e.target.value })}
          />
        </Field>
        <Field label="Title" className="sm:col-span-2">
          <Input
            value={data.title}
            disabled={disabled}
            onChange={(e) => setGuide({ title: e.target.value })}
          />
        </Field>
        <Field label="Description" className="sm:col-span-2">
          <Textarea
            value={data.description}
            disabled={disabled}
            onChange={(e) => setGuide({ description: e.target.value })}
          />
        </Field>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-slate-800">
            Exam guide stats
          </span>
          {!disabled ? (
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                setStats([
                  ...stats,
                  { id: newId("stat"), label: "", value: "", hint: "" },
                ])
              }
            >
              <Plus className="size-3.5" /> Add stat
            </Button>
          ) : null}
        </div>
        {stats.map((stat, index) => (
          <div key={stat.id} className="rounded-xl border border-slate-200 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Stat {index + 1}
              </span>
              {!disabled ? (
                <button
                  type="button"
                  className="cursor-pointer text-xs font-semibold text-red-600 hover:underline"
                  onClick={() => setStats(stats.filter((_, i) => i !== index))}
                >
                  Remove
                </button>
              ) : null}
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Id">
                <Input
                  value={stat.id}
                  disabled={disabled}
                  onChange={(e) => {
                    const next = [...stats];
                    next[index] = { ...stat, id: e.target.value };
                    setStats(next);
                  }}
                />
              </Field>
              <Field label="Label">
                <Input
                  value={stat.label}
                  disabled={disabled}
                  onChange={(e) => {
                    const next = [...stats];
                    next[index] = { ...stat, label: e.target.value };
                    setStats(next);
                  }}
                />
              </Field>
              <Field label="Value">
                <Input
                  value={stat.value}
                  disabled={disabled}
                  onChange={(e) => {
                    const next = [...stats];
                    next[index] = { ...stat, value: e.target.value };
                    setStats(next);
                  }}
                />
              </Field>
              <Field label="Hint">
                <Input
                  value={stat.hint}
                  disabled={disabled}
                  onChange={(e) => {
                    const next = [...stats];
                    next[index] = { ...stat, hint: e.target.value };
                    setStats(next);
                  }}
                />
              </Field>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

type TestFields = {
  title: string;
  enrolledLabel: string;
  enrolledExtra: string;
  avatars: string[];
  domains: CourseTestDomain[];
  mockTestsLabel: string;
  durationLabel: string;
  marksLabel: string;
};

const EMPTY_TEST: TestFields = {
  title: "",
  enrolledLabel: "",
  enrolledExtra: "",
  avatars: [],
  domains: [],
  mockTestsLabel: "",
  durationLabel: "",
  marksLabel: "",
};

export function TestFieldsEditor({
  value,
  onChange,
  disabled,
}: {
  value: unknown;
  onChange: (next: TestFields) => void;
  disabled?: boolean;
}) {
  const data: TestFields =
    value && typeof value === "object"
      ? {
          ...EMPTY_TEST,
          ...(Object.fromEntries(
            Object.entries(value as Record<string, unknown>).filter(
              ([key, v]) =>
                key !== "domains" && key !== "avatars" && typeof v === "string",
            ),
          ) as Partial<TestFields>),
          avatars: Array.isArray((value as { avatars?: unknown }).avatars)
            ? ((value as { avatars: unknown[] }).avatars.filter(
                (v): v is string => typeof v === "string" && v.trim() !== "",
              ) as string[])
            : [],
          domains: Array.isArray((value as { domains?: unknown }).domains)
            ? asRecordArray((value as { domains: unknown }).domains).map(
                (v, i) => ({
                  id: typeof v.id === "string" && v.id ? v.id : `d-${i}`,
                  icon:
                    typeof v.icon === "string" && v.icon
                      ? v.icon
                      : "lucide:shield-check",
                  title: typeof v.title === "string" ? v.title : "",
                  subtitle: typeof v.subtitle === "string" ? v.subtitle : "",
                }),
              )
            : [],
        }
      : EMPTY_TEST;

  function set<K extends keyof TestFields>(key: K, next: TestFields[K]) {
    onChange({ ...data, [key]: next });
  }

  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-500">
        Matches{" "}
        <code className="rounded bg-slate-100 px-1">CourseTestBlock</code>. The
        public CTA opens the practice-test lead modal (fixed label). Upload
        avatars via Media Library; leave empty to use site defaults.
      </p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Title" className="sm:col-span-2">
          <Input
            value={data.title}
            disabled={disabled}
            onChange={(e) => set("title", e.target.value)}
          />
        </Field>
        <Field label="Enrolled label">
          <Input
            value={data.enrolledLabel}
            disabled={disabled}
            onChange={(e) => set("enrolledLabel", e.target.value)}
          />
        </Field>
        <Field label="Enrolled extra">
          <Input
            value={data.enrolledExtra}
            disabled={disabled}
            placeholder="+38"
            onChange={(e) => set("enrolledExtra", e.target.value)}
          />
        </Field>
        <Field label="Mock tests label">
          <Input
            value={data.mockTestsLabel}
            disabled={disabled}
            onChange={(e) => set("mockTestsLabel", e.target.value)}
          />
        </Field>
        <Field label="Duration label">
          <Input
            value={data.durationLabel}
            disabled={disabled}
            onChange={(e) => set("durationLabel", e.target.value)}
          />
        </Field>
        <Field label="Marks label">
          <Input
            value={data.marksLabel}
            disabled={disabled}
            onChange={(e) => set("marksLabel", e.target.value)}
          />
        </Field>
        <div className="sm:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-800">
              Avatar images
            </span>
            {!disabled ? (
              <Button
                type="button"
                variant="secondary"
                onClick={() => set("avatars", [...data.avatars, ""])}
              >
                <Plus className="size-3.5" /> Add avatar
              </Button>
            ) : null}
          </div>
          {data.avatars.length === 0 ? (
            <p className="text-xs text-slate-400">
              No custom avatars — public page uses defaults.
            </p>
          ) : null}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {data.avatars.map((src, index) => (
              <div
                key={`avatar-${index}`}
                className="rounded-xl border border-slate-200 p-3"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Avatar {index + 1}
                  </span>
                  {!disabled ? (
                    <button
                      type="button"
                      className="cursor-pointer text-xs font-semibold text-red-600 hover:underline"
                      onClick={() =>
                        set(
                          "avatars",
                          data.avatars.filter((_, i) => i !== index),
                        )
                      }
                    >
                      Remove
                    </button>
                  ) : null}
                </div>
                <MediaPickerField
                  label="Image"
                  folder="courses"
                  value={src ? { id: src, url: src } : null}
                  disabled={disabled}
                  onChange={(asset) => {
                    const next = [...data.avatars];
                    next[index] = asset?.url ?? "";
                    set("avatars", next);
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-slate-800">
            Test domains
          </span>
          {!disabled ? (
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                set("domains", [
                  ...data.domains,
                  {
                    id: newId("d"),
                    icon: "lucide:shield-check",
                    title: "",
                    subtitle: "",
                  },
                ])
              }
            >
              <Plus className="size-3.5" /> Add domain
            </Button>
          ) : null}
        </div>
        {data.domains.map((item, index) => (
          <div key={item.id} className="rounded-xl border border-slate-200 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Domain {index + 1}
              </span>
              {!disabled ? (
                <button
                  type="button"
                  className="cursor-pointer text-xs font-semibold text-red-600 hover:underline"
                  onClick={() =>
                    set(
                      "domains",
                      data.domains.filter((_, i) => i !== index),
                    )
                  }
                >
                  Remove
                </button>
              ) : null}
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Title">
                <Input
                  value={item.title}
                  disabled={disabled}
                  onChange={(e) => {
                    const next = [...data.domains];
                    next[index] = { ...item, title: e.target.value };
                    set("domains", next);
                  }}
                />
              </Field>
              <Field label="Subtitle">
                <Input
                  value={item.subtitle}
                  disabled={disabled}
                  onChange={(e) => {
                    const next = [...data.domains];
                    next[index] = { ...item, subtitle: e.target.value };
                    set("domains", next);
                  }}
                />
              </Field>
              <div className="sm:col-span-2">
                <IconPickerField
                  label="Icon"
                  value={item.icon}
                  disabled={disabled}
                  onChange={(icon) => {
                    const next = [...data.domains];
                    next[index] = {
                      ...item,
                      icon: icon || "lucide:shield-check",
                    };
                    set("domains", next);
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function OfferBatchesEditor({
  value,
  onChange,
  disabled,
  defaultPrice = 0,
  defaultOriginalPrice = 0,
}: {
  value: unknown;
  onChange: (next: CourseBatchOffer[]) => void;
  disabled?: boolean;
  defaultPrice?: number;
  defaultOriginalPrice?: number;
}) {
  const now = new Date();
  const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const tomorrow = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
  );
  const tomorrowIso = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, "0")}-${String(tomorrow.getDate()).padStart(2, "0")}`;
  const [tab, setTab] = useState<"active" | "archived">("active");
  const [currentPage, setCurrentPage] = useState(1);

  const items: CourseBatchOffer[] = asRecordArray(value).map((v, i) => {
    const rawStart = typeof v.startDate === "string" ? v.startDate.trim() : "";
    const rawEnd = typeof v.endDate === "string" ? v.endDate.trim() : "";
    const legacyRange =
      typeof v.dateRange === "string" ? v.dateRange.trim() : "";
    const inferredStart = rawStart || inferStartDateFromRange(legacyRange);
    const resolvedEnd =
      rawEnd ||
      inferEndDateFromRange(inferredStart, legacyRange) ||
      inferredStart ||
      tomorrowIso;
    const computedRange = formatBatchDateRange(
      inferredStart,
      resolvedEnd,
      legacyRange,
    );

    const price =
      typeof v.price === "number" && Number.isFinite(v.price)
        ? v.price
        : typeof v.price === "string" && v.price.trim() !== ""
          ? Number(v.price) || defaultPrice
          : defaultPrice;
    const originalPrice =
      typeof v.originalPrice === "number" && Number.isFinite(v.originalPrice)
        ? v.originalPrice
        : typeof v.originalPrice === "string" && v.originalPrice.trim() !== ""
          ? Number(v.originalPrice) || defaultOriginalPrice
          : defaultOriginalPrice;
    const isDiscounted = price < originalPrice;

    const earlyBirdEndDate =
      typeof v.earlyBirdEndDate === "string" && v.earlyBirdEndDate.trim()
        ? v.earlyBirdEndDate.trim()
        : v.earlyBirdEndDate === null
          ? null
          : isDiscounted
            ? computeEarlyBirdEndDate(inferredStart || tomorrowIso)
            : null;

    const earlyBirdMaxUsers =
      typeof v.earlyBirdMaxUsers === "number" && v.earlyBirdMaxUsers > 0
        ? v.earlyBirdMaxUsers
        : typeof v.earlyBirdMaxUsers === "string" &&
            v.earlyBirdMaxUsers.trim() !== ""
          ? Number(v.earlyBirdMaxUsers) || null
          : v.earlyBirdMaxUsers === null
            ? null
            : isDiscounted
              ? getDeterministicMaxUsers(inferredStart || tomorrowIso, i)
              : null;

    return {
      id: typeof v.id === "string" && v.id ? v.id : `batch-${i + 1}`,
      timingBadge: v.timingBadge === "Weekend" ? "Weekend" : "Weekday",
      dateRange: computedRange,
      timeRange: typeof v.timeRange === "string" ? v.timeRange : "",
      modeLabel: typeof v.modeLabel === "string" ? v.modeLabel : "",
      batchTypeLabel:
        typeof v.batchTypeLabel === "string" ? v.batchTypeLabel : "",
      trainerName: typeof v.trainerName === "string" ? v.trainerName : "",
      startDate: inferredStart || tomorrowIso,
      endDate: resolvedEnd,
      batchGuaranteed: Boolean(v.batchGuaranteed),
      price,
      originalPrice,
      earlyBirdEndDate,
      earlyBirdMaxUsers,
      emiLabel: typeof v.emiLabel === "string" ? v.emiLabel : "",
      downloadLabel:
        typeof v.downloadLabel === "string" && v.downloadLabel.trim()
          ? v.downloadLabel.trim()
          : "Download Curriculum",
      enrollLabel:
        typeof v.enrollLabel === "string" && v.enrollLabel.trim()
          ? v.enrollLabel.trim()
          : "Enroll Now",
    };
  });

  // Track original index so modifications apply back accurately to the array
  const indexed = items.map((item, originalIndex) => ({ item, originalIndex }));
  const activeBatches = indexed
    .filter(({ item }) => !isBatchExpired(item))
    .sort((a, b) =>
      (a.item.startDate || "").localeCompare(b.item.startDate || ""),
    );
  const archivedBatches = indexed
    .filter(({ item }) => isBatchExpired(item))
    .sort((a, b) =>
      (b.item.startDate || "").localeCompare(a.item.startDate || ""),
    );

  const currentList = tab === "active" ? activeBatches : archivedBatches;
  const PAGE_SIZE = 3;
  const totalPages = Math.ceil(currentList.length / PAGE_SIZE) || 1;
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const paginatedList = currentList.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  return (
    <div className="space-y-4">
      {/* Sub-tab navigation & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setTab("active");
              setCurrentPage(1);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
              tab === "active"
                ? "bg-secondary-700 text-white shadow-xs"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Calendar className="size-3.5" />
            Active Batches ({activeBatches.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("archived");
              setCurrentPage(1);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
              tab === "archived"
                ? "bg-slate-800 text-white shadow-xs"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Archive className="size-3.5" />
            Archived Batches ({archivedBatches.length})
          </button>
        </div>

        {!disabled && tab === "active" ? (
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              const p = items[items.length - 1]?.price ?? defaultPrice;
              const op =
                items[items.length - 1]?.originalPrice ?? defaultOriginalPrice;
              const isDisc = p < op;
              const newBatch: CourseBatchOffer = {
                id: newId("batch"),
                timingBadge: "Weekend",
                dateRange: formatBatchDateRange(tomorrowIso, tomorrowIso),
                timeRange: "09:00 AM – 05:00 PM IST",
                modeLabel: "Live Online",
                batchTypeLabel: "Weekend Batch",
                trainerName: "",
                startDate: tomorrowIso,
                endDate: tomorrowIso,
                batchGuaranteed: false,
                price: p,
                originalPrice: op,
                earlyBirdEndDate: isDisc
                  ? computeEarlyBirdEndDate(tomorrowIso)
                  : null,
                earlyBirdMaxUsers: isDisc
                  ? getDeterministicMaxUsers(tomorrowIso, items.length)
                  : null,
                emiLabel: "",
                downloadLabel: "Download Curriculum",
                enrollLabel: "Enroll Now",
              };
              onChange([...items, newBatch]);
            }}
          >
            <Plus className="size-3.5" /> Add batch
          </Button>
        ) : null}
      </div>

      <p className="text-xs text-slate-500">
        Batches automatically move to <strong>Archived Batches</strong> at 00:00
        (midnight) when their start date begins and are hidden on the public
        frontend. Toggle <strong>✓ Batch Guaranteed</strong> to replace the
        discount badge with a guaranteed batch badge.
      </p>

      {paginatedList.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center bg-slate-50/50">
          <p className="text-sm font-semibold text-slate-600">
            {tab === "active"
              ? "No active batches currently scheduled."
              : "No archived batches."}
          </p>
          {tab === "active" && !disabled ? (
            <p className="mt-1 text-xs text-slate-400">
              Click &quot;Add batch&quot; above to create a new upcoming batch.
            </p>
          ) : null}
        </div>
      ) : null}

      {paginatedList.map(({ item, originalIndex }, pageIdx) => {
        const isExpired = isBatchExpired(item);
        const isAlternate = pageIdx % 2 === 1;
        const computedRange = formatBatchDateRange(
          item.startDate,
          item.endDate,
          item.dateRange,
        );
        const hasEarlyBird =
          (item.earlyBirdEndDate !== null &&
            item.earlyBirdEndDate !== undefined &&
            item.earlyBirdEndDate !== "") ||
          (item.earlyBirdMaxUsers !== null &&
            item.earlyBirdMaxUsers !== undefined) ||
          item.price < item.originalPrice;
        const ebActive =
          item.price < item.originalPrice &&
          (!item.earlyBirdEndDate || item.earlyBirdEndDate >= todayIso) &&
          (item.earlyBirdMaxUsers === null ||
            item.earlyBirdMaxUsers === undefined ||
            item.earlyBirdMaxUsers > 0);

        return (
          <div
            key={item.id}
            className={`space-y-3 rounded-2xl border p-4 sm:p-5 shadow-xs transition ${
              isExpired
                ? "border-slate-200 bg-slate-50/70"
                : isAlternate
                  ? "border-slate-200 bg-[#F4F8FC] hover:border-slate-300"
                  : "border-slate-300 bg-white hover:border-slate-400"
            }`}
          >
            {/* Batch Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="font-heading text-sm font-bold text-slate-900">
                  Batch {originalIndex + 1}
                </span>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                  {item.id}
                </span>
                {isExpired ? (
                  <span className="rounded-full bg-amber-100 text-amber-800 px-2.5 py-0.5 text-[10px] font-bold uppercase">
                    Archived
                  </span>
                ) : (
                  <span className="rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[10px] font-bold uppercase">
                    Active
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                {/* Batch Guaranteed Toggle */}
                <label
                  className={`inline-flex items-center gap-2 cursor-pointer select-none rounded-xl border px-3 py-1.5 text-xs font-bold transition shadow-2xs ${
                    item.batchGuaranteed
                      ? "border-emerald-400 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20"
                      : "border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100 hover:border-slate-400"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={Boolean(item.batchGuaranteed)}
                    disabled={disabled}
                    onChange={(e) => {
                      const next = [...items];
                      next[originalIndex] = {
                        ...item,
                        batchGuaranteed: e.target.checked,
                      };
                      onChange(next);
                    }}
                    className="size-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                  />
                  <span
                    className={
                      item.batchGuaranteed
                        ? "text-emerald-900 font-extrabold"
                        : "text-slate-700"
                    }
                  >
                    Batch Guaranteed
                  </span>
                </label>

                {isExpired && !disabled ? (
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 cursor-pointer text-xs font-semibold text-secondary-700 hover:underline"
                    onClick={() => {
                      const next = [...items];
                      next[originalIndex] = {
                        ...item,
                        startDate: tomorrowIso,
                        endDate: tomorrowIso,
                        dateRange: formatBatchDateRange(
                          tomorrowIso,
                          tomorrowIso,
                          item.dateRange,
                        ),
                      };
                      onChange(next);
                    }}
                  >
                    <RotateCcw className="size-3" /> Reactivate
                  </button>
                ) : null}

                {!disabled ? (
                  <button
                    type="button"
                    className="cursor-pointer text-xs font-semibold text-red-600 hover:underline"
                    onClick={() =>
                      onChange(items.filter((_, i) => i !== originalIndex))
                    }
                  >
                    <Trash2 className="size-3.5 inline mr-0.5" /> Remove
                  </button>
                ) : null}
              </div>
            </div>

            {/* Date & Range Notice */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Timing badge">
                <Select
                  value={item.timingBadge}
                  disabled={disabled}
                  onChange={(e) => {
                    const next = [...items];
                    next[originalIndex] = {
                      ...item,
                      timingBadge: e.target
                        .value as CourseBatchOffer["timingBadge"],
                    };
                    onChange(next);
                  }}
                >
                  <option value="Weekday">Weekday</option>
                  <option value="Weekend">Weekend</option>
                </Select>
              </Field>

              <div className="grid grid-cols-2 gap-2">
                <Field label="Start date" hint="First day of training.">
                  <Input
                    type="date"
                    value={item.startDate || ""}
                    disabled={disabled}
                    onChange={(e) => {
                      const sDate = e.target.value;
                      const next = [...items];
                      const curEnd = item.endDate || sDate;
                      const newEnd = curEnd < sDate ? sDate : curEnd;
                      next[originalIndex] = {
                        ...item,
                        startDate: sDate,
                        endDate: newEnd,
                        dateRange: formatBatchDateRange(
                          sDate,
                          newEnd,
                          item.dateRange,
                        ),
                      };
                      onChange(next);
                    }}
                  />
                </Field>
                <Field label="End date" hint="Last day of training.">
                  <Input
                    type="date"
                    value={item.endDate || item.startDate || ""}
                    min={item.startDate || undefined}
                    disabled={disabled}
                    onChange={(e) => {
                      const eDate = e.target.value;
                      const next = [...items];
                      next[originalIndex] = {
                        ...item,
                        endDate: eDate,
                        dateRange: formatBatchDateRange(
                          item.startDate,
                          eDate,
                          item.dateRange,
                        ),
                      };
                      onChange(next);
                    }}
                  />
                </Field>
              </div>

              <div className="sm:col-span-2 rounded-xl bg-blue-50/70 border border-blue-200/80 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-blue-900">
                <span className="font-semibold flex items-center gap-1.5">
                  <Calendar className="size-4 text-secondary-700" />
                  Public Date Range: <strong>{computedRange}</strong>
                </span>
                {item.batchGuaranteed ? (
                  <span className="rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[11px] font-bold">
                    ✓ Batch Guaranteed Badge Active
                  </span>
                ) : null}
              </div>

              <Field label="Trainer" className="sm:col-span-2">
                <Input
                  value={item.trainerName}
                  disabled={disabled}
                  placeholder="e.g. Certified Enterprise Agile Coach"
                  onChange={(e) => {
                    const next = [...items];
                    next[originalIndex] = {
                      ...item,
                      trainerName: e.target.value,
                    };
                    onChange(next);
                  }}
                />
              </Field>

              <Field label="Mode">
                <Input
                  value={item.modeLabel}
                  disabled={disabled}
                  placeholder="Live Online"
                  onChange={(e) => {
                    const next = [...items];
                    next[originalIndex] = {
                      ...item,
                      modeLabel: e.target.value,
                    };
                    onChange(next);
                  }}
                />
              </Field>

              <Field label="Batch type">
                <Input
                  value={item.batchTypeLabel}
                  disabled={disabled}
                  placeholder="Weekend Batch"
                  onChange={(e) => {
                    const next = [...items];
                    next[originalIndex] = {
                      ...item,
                      batchTypeLabel: e.target.value,
                    };
                    onChange(next);
                  }}
                />
              </Field>

              <Field label="Time range" className="sm:col-span-2">
                <Input
                  value={item.timeRange}
                  disabled={disabled}
                  placeholder="09:00 AM – 05:00 PM IST"
                  onChange={(e) => {
                    const next = [...items];
                    next[originalIndex] = {
                      ...item,
                      timeRange: e.target.value,
                    };
                    onChange(next);
                  }}
                />
              </Field>

              {/* ─── Pricing Section ─────────────────────────────────────────── */}
              {hasEarlyBird ? (
                <div className="sm:col-span-2 rounded-xl border border-amber-200 bg-amber-50/50 p-3.5 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-slate-700">
                      🔥 Early Bird Pricing
                    </p>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        ebActive
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {ebActive
                        ? "🔥 Active on Frontend"
                        : "⚠️ Expired / Inactive"}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Field
                      label="Early Bird Price (₹)"
                      hint="Discounted price charged while offer is active."
                    >
                      <Input
                        type="number"
                        value={item.price || ""}
                        disabled={disabled}
                        placeholder="e.g. 27000"
                        onChange={(e) => {
                          const next = [...items];
                          next[originalIndex] = {
                            ...item,
                            price:
                              e.target.value === ""
                                ? 0
                                : Number(e.target.value),
                          };
                          onChange(next);
                        }}
                      />
                    </Field>
                    <Field
                      label="Course Price (₹)"
                      hint="Original course fee — active when early bird ends."
                    >
                      <Input
                        type="number"
                        value={item.originalPrice || ""}
                        disabled={disabled}
                        placeholder="e.g. 38999"
                        onChange={(e) => {
                          const next = [...items];
                          next[originalIndex] = {
                            ...item,
                            originalPrice:
                              e.target.value === ""
                                ? 0
                                : Number(e.target.value),
                          };
                          onChange(next);
                        }}
                      />
                    </Field>
                    <Field
                      label="Early Bird End Date"
                      hint="Past dates disabled. Offer expires at end of this date."
                    >
                      <Input
                        type="date"
                        value={item.earlyBirdEndDate || ""}
                        min={todayIso}
                        disabled={disabled}
                        onChange={(e) => {
                          const next = [...items];
                          next[originalIndex] = {
                            ...item,
                            earlyBirdEndDate: e.target.value || null,
                          };
                          onChange(next);
                        }}
                      />
                    </Field>
                    <Field
                      label="Max Early Bird Seats (Remaining)"
                      hint="Live count. Automatically decrements on purchase; when 0, offer expires."
                    >
                      <Input
                        type="number"
                        value={item.earlyBirdMaxUsers ?? ""}
                        disabled={disabled}
                        placeholder="e.g. 15"
                        min={0}
                        onChange={(e) => {
                          const next = [...items];
                          next[originalIndex] = {
                            ...item,
                            earlyBirdMaxUsers:
                              e.target.value === ""
                                ? null
                                : Number(e.target.value),
                          };
                          onChange(next);
                        }}
                      />
                    </Field>
                  </div>
                  {!disabled ? (
                    <div className="flex items-center justify-between pt-1 border-t border-amber-200/60">
                      <p className="text-[11px] text-slate-500">
                        {item.price &&
                        item.originalPrice &&
                        item.price < item.originalPrice
                          ? `Discount: ${Math.round((1 - item.price / item.originalPrice) * 100)}% OFF`
                          : "Enter early bird price lower than course price to activate discount"}
                      </p>
                      <button
                        type="button"
                        className="cursor-pointer text-xs font-semibold text-red-600 hover:underline"
                        onClick={() => {
                          const orig =
                            item.originalPrice ||
                            item.price ||
                            defaultOriginalPrice ||
                            0;
                          const next = [...items];
                          next[originalIndex] = {
                            ...item,
                            price: orig,
                            originalPrice: orig,
                            earlyBirdEndDate: null,
                            earlyBirdMaxUsers: null,
                          };
                          onChange(next);
                        }}
                      >
                        ✕ Remove early bird offer
                      </button>
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-slate-600">
                      Pricing
                    </span>
                    <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-600 uppercase">
                      Standard Price (No Early Bird)
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Field
                      label="Course Price (₹)"
                      hint="Standard fee for this batch."
                    >
                      <Input
                        type="number"
                        value={item.originalPrice || item.price || ""}
                        disabled={disabled}
                        placeholder="e.g. 38999"
                        onChange={(e) => {
                          const val =
                            e.target.value === "" ? 0 : Number(e.target.value);
                          const next = [...items];
                          next[originalIndex] = {
                            ...item,
                            price: val,
                            originalPrice: val,
                            earlyBirdEndDate: null,
                            earlyBirdMaxUsers: null,
                          };
                          onChange(next);
                        }}
                      />
                    </Field>
                    <div className="flex flex-col justify-end">
                      {!disabled ? (
                        <button
                          type="button"
                          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-primary-700/30 bg-primary-700/10 px-4 text-xs font-bold text-primary-700 hover:bg-primary-700/20 cursor-pointer transition"
                          onClick={() => {
                            const orig =
                              item.originalPrice ||
                              item.price ||
                              defaultOriginalPrice ||
                              38999;
                            const discounted = Math.max(
                              1,
                              Math.round(orig * 0.7),
                            );
                            const next = [...items];
                            next[originalIndex] = {
                              ...item,
                              originalPrice: orig,
                              price: discounted,
                              earlyBirdEndDate: "2026-11-30",
                              earlyBirdMaxUsers: 15,
                            };
                            onChange(next);
                          }}
                        >
                          🔥 + Add Early Bird Offer
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              )}

              <Field
                label="EMI label"
                className="sm:col-span-2"
                hint="Leave blank to auto-generate from price."
              >
                <Input
                  value={item.emiLabel || ""}
                  disabled={disabled}
                  placeholder="EMI from ₹6,500/month"
                  onChange={(e) => {
                    const next = [...items];
                    next[originalIndex] = { ...item, emiLabel: e.target.value };
                    onChange(next);
                  }}
                />
              </Field>
              <Field label="Download curriculum label">
                <Input
                  value={item.downloadLabel || "Download Curriculum"}
                  disabled={disabled}
                  onChange={(e) => {
                    const next = [...items];
                    next[originalIndex] = {
                      ...item,
                      downloadLabel: e.target.value,
                    };
                    onChange(next);
                  }}
                />
              </Field>
              <Field label="Enroll button label">
                <Input
                  value={item.enrollLabel || "Enroll Now"}
                  disabled={disabled}
                  onChange={(e) => {
                    const next = [...items];
                    next[originalIndex] = {
                      ...item,
                      enrollLabel: e.target.value,
                    };
                    onChange(next);
                  }}
                />
              </Field>
            </div>
          </div>
        );
      })}

      {/* Pagination Controls */}
      {totalPages > 1 ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3">
          <p className="text-xs text-slate-500">
            Showing {(safePage - 1) * PAGE_SIZE + 1}–
            {Math.min(safePage * PAGE_SIZE, currentList.length)} of{" "}
            {currentList.length} {tab === "active" ? "active" : "archived"}{" "}
            batches (3 per page)
          </p>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="secondary"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage(safePage - 1)}
            >
              <ChevronLeft className="size-3.5" /> Prev
            </Button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setCurrentPage(p)}
                className={`size-7.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  p === safePage
                    ? "bg-slate-900 text-white shadow-xs"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {p}
              </button>
            ))}
            <Button
              type="button"
              variant="secondary"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage(safePage + 1)}
            >
              Next <ChevronRight className="size-3.5" />
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function UpcomingBatchEditor({
  value,
  onChange,
  disabled,
}: {
  value: CourseOffer["upcomingBatch"] | null | undefined;
  onChange: (next: NonNullable<CourseOffer["upcomingBatch"]>) => void;
  disabled?: boolean;
}) {
  const data = {
    title: value?.title || "Upcoming batch",
    timingBadge: value?.timingBadge || "Weekday",
    dateRange: value?.dateRange || "",
    timeRange: value?.timeRange || "",
    modeLabel: value?.modeLabel || "Online Classroom",
    batchTypeLabel: value?.batchTypeLabel || "Weekday Batch",
    instructorName: value?.instructorName || "",
    price:
      typeof value?.price === "number" && Number.isFinite(value.price)
        ? value.price
        : 0,
    originalPrice:
      typeof value?.originalPrice === "number" &&
      Number.isFinite(value.originalPrice)
        ? value.originalPrice
        : 0,
    emiLabel: value?.emiLabel || "",
    enrollLabel: value?.enrollLabel || "Enroll Now",
    viewDatesLabel: value?.viewDatesLabel || "View all Schedules",
  };

  function set<K extends keyof typeof data>(
    key: K,
    nextValue: (typeof data)[K],
  ) {
    onChange({ ...data, [key]: nextValue });
  }

  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-500">
        Fields match the public sidebar upcoming card. Discount % is calculated
        from prices. Leave EMI blank to auto-generate from price (÷6).
      </p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Card title" className="sm:col-span-2">
          <Input
            value={data.title}
            disabled={disabled}
            onChange={(e) => set("title", e.target.value)}
          />
        </Field>
        <Field label="Timing badge">
          <Select
            value={data.timingBadge === "Weekend" ? "Weekend" : "Weekday"}
            disabled={disabled}
            onChange={(e) => set("timingBadge", e.target.value)}
          >
            <option value="Weekday">Weekday</option>
            <option value="Weekend">Weekend</option>
          </Select>
        </Field>
        <Field label="Instructor">
          <Input
            value={data.instructorName}
            disabled={disabled}
            onChange={(e) => set("instructorName", e.target.value)}
          />
        </Field>
        <Field label="Date range">
          <Input
            value={data.dateRange}
            disabled={disabled}
            placeholder="Aug 11 – Aug 12"
            onChange={(e) => set("dateRange", e.target.value)}
          />
        </Field>
        <Field label="Time range">
          <Input
            value={data.timeRange}
            disabled={disabled}
            placeholder="IST 10:00 AM – 06:00 PM"
            onChange={(e) => set("timeRange", e.target.value)}
          />
        </Field>
        <Field label="Mode">
          <Input
            value={data.modeLabel}
            disabled={disabled}
            onChange={(e) => set("modeLabel", e.target.value)}
          />
        </Field>
        <Field label="Batch type">
          <Input
            value={data.batchTypeLabel}
            disabled={disabled}
            onChange={(e) => set("batchTypeLabel", e.target.value)}
          />
        </Field>
        <Field label="Price (₹)">
          <Input
            type="number"
            value={data.price || ""}
            disabled={disabled}
            onChange={(e) =>
              set("price", e.target.value === "" ? 0 : Number(e.target.value))
            }
          />
        </Field>
        <Field label="Original price (₹)">
          <Input
            type="number"
            value={data.originalPrice || ""}
            disabled={disabled}
            onChange={(e) =>
              set(
                "originalPrice",
                e.target.value === "" ? 0 : Number(e.target.value),
              )
            }
          />
        </Field>
        <Field
          label="EMI label"
          className="sm:col-span-2"
          hint="Leave blank to auto-generate from price."
        >
          <Input
            value={data.emiLabel}
            disabled={disabled}
            placeholder="EMI from ₹6,500/month"
            onChange={(e) => set("emiLabel", e.target.value)}
          />
        </Field>
        <Field label="Enroll button label">
          <Input
            value={data.enrollLabel}
            disabled={disabled}
            onChange={(e) => set("enrollLabel", e.target.value)}
          />
        </Field>
        <Field
          label="View schedules label"
          hint="Scrolls to the Running Batches section on the left."
        >
          <Input
            value={data.viewDatesLabel}
            disabled={disabled}
            onChange={(e) => set("viewDatesLabel", e.target.value)}
          />
        </Field>
      </div>
    </div>
  );
}

export function CourseInfoItemsEditor({
  value,
  onChange,
  disabled,
}: {
  value: unknown;
  onChange: (next: CourseInfoItem[]) => void;
  disabled?: boolean;
}) {
  const items: CourseInfoItem[] = asRecordArray(value).map((v, i) => ({
    id: typeof v.id === "string" && v.id ? v.id : `info-${i}`,
    icon: typeof v.icon === "string" && v.icon ? v.icon : "lucide:clock",
    tone: INFO_TONES.includes(v.tone as CourseInfoTone)
      ? (v.tone as CourseInfoTone)
      : "purple",
    label: typeof v.label === "string" ? v.label : "",
    value: typeof v.value === "string" ? v.value : "",
  }));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-800">Info grid</span>
        {!disabled ? (
          <Button
            type="button"
            variant="secondary"
            onClick={() =>
              onChange([
                ...items,
                {
                  id: newId("info"),
                  icon: "lucide:clock",
                  tone: "purple",
                  label: "",
                  value: "",
                },
              ])
            }
          >
            <Plus className="size-3.5" /> Add item
          </Button>
        ) : null}
      </div>
      {items.map((item, index) => (
        <div key={item.id} className="rounded-xl border border-slate-200 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Item {index + 1}
            </span>
            {!disabled ? (
              <button
                type="button"
                className="cursor-pointer text-xs font-semibold text-red-600 hover:underline"
                onClick={() => onChange(items.filter((_, i) => i !== index))}
              >
                Remove
              </button>
            ) : null}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Label">
              <Input
                value={item.label}
                disabled={disabled}
                onChange={(e) => {
                  const next = [...items];
                  next[index] = { ...item, label: e.target.value };
                  onChange(next);
                }}
              />
            </Field>
            <Field label="Value">
              <Input
                value={item.value}
                disabled={disabled}
                onChange={(e) => {
                  const next = [...items];
                  next[index] = { ...item, value: e.target.value };
                  onChange(next);
                }}
              />
            </Field>
            <div className="sm:col-span-2">
              <IconPickerField
                label="Icon"
                value={item.icon}
                disabled={disabled}
                onChange={(icon) => {
                  const next = [...items];
                  next[index] = { ...item, icon: icon || "lucide:clock" };
                  onChange(next);
                }}
              />
            </div>
            <Field label="Tone">
              <Select
                value={item.tone}
                disabled={disabled}
                onChange={(e) => {
                  const next = [...items];
                  next[index] = {
                    ...item,
                    tone: e.target.value as CourseInfoTone,
                  };
                  onChange(next);
                }}
              >
                {INFO_TONES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        </div>
      ))}
    </div>
  );
}

export function TrustStatsEditor({
  value,
  onChange,
  disabled,
}: {
  value: unknown;
  onChange: (next: CourseTrustStat[]) => void;
  disabled?: boolean;
}) {
  const items: CourseTrustStat[] = asRecordArray(value).map((v, i) => ({
    id: typeof v.id === "string" && v.id ? v.id : `stat-${i}`,
    icon: typeof v.icon === "string" && v.icon ? v.icon : "lucide:star",
    tone: v.tone === "green" ? "green" : "purple",
    value: typeof v.value === "string" ? v.value : "",
    label: typeof v.label === "string" ? v.label : "",
    showStars: Boolean(v.showStars),
  }));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-800">
          Trust bar stats
        </span>
        {!disabled ? (
          <Button
            type="button"
            variant="secondary"
            onClick={() =>
              onChange([
                ...items,
                {
                  id: newId("stat"),
                  icon: "lucide:star",
                  tone: "purple",
                  value: "",
                  label: "",
                },
              ])
            }
          >
            <Plus className="size-3.5" /> Add stat
          </Button>
        ) : null}
      </div>
      {items.map((item, index) => (
        <div key={item.id} className="rounded-xl border border-slate-200 p-4">
          <div className="mb-3 flex justify-end">
            {!disabled ? (
              <button
                type="button"
                className="cursor-pointer text-xs font-semibold text-red-600 hover:underline"
                onClick={() => onChange(items.filter((_, i) => i !== index))}
              >
                Remove
              </button>
            ) : null}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Value">
              <Input
                value={item.value}
                disabled={disabled}
                onChange={(e) => {
                  const next = [...items];
                  next[index] = { ...item, value: e.target.value };
                  onChange(next);
                }}
              />
            </Field>
            <Field label="Label">
              <Input
                value={item.label}
                disabled={disabled}
                onChange={(e) => {
                  const next = [...items];
                  next[index] = { ...item, label: e.target.value };
                  onChange(next);
                }}
              />
            </Field>
            <div className="sm:col-span-2">
              <IconPickerField
                label="Icon (use “live” for the pulsing green dot)"
                value={item.icon === "live" ? "" : item.icon}
                disabled={disabled}
                onChange={(icon) => {
                  const next = [...items];
                  next[index] = { ...item, icon: icon || "lucide:star" };
                  onChange(next);
                }}
              />
              {!disabled ? (
                <button
                  type="button"
                  className="mt-2 cursor-pointer text-xs font-semibold text-primary-700 hover:underline"
                  onClick={() => {
                    const next = [...items];
                    next[index] = { ...item, icon: "live" };
                    onChange(next);
                  }}
                >
                  Use live pulse indicator
                </button>
              ) : null}
              {item.icon === "live" ? (
                <p className="mt-1 text-xs text-slate-500">
                  Current: live pulse indicator
                </p>
              ) : null}
            </div>
            <Field label="Tone">
              <Select
                value={item.tone}
                disabled={disabled}
                onChange={(e) => {
                  const next = [...items];
                  next[index] = {
                    ...item,
                    tone: e.target.value as "purple" | "green",
                  };
                  onChange(next);
                }}
              >
                <option value="purple">purple</option>
                <option value="green">green</option>
              </Select>
            </Field>
            <label className="flex items-center gap-2 text-sm text-slate-700 sm:col-span-2">
              <input
                type="checkbox"
                className="size-4 rounded border-slate-300"
                checked={Boolean(item.showStars)}
                disabled={disabled}
                onChange={(e) => {
                  const next = [...items];
                  next[index] = { ...item, showStars: e.target.checked };
                  onChange(next);
                }}
              />
              Show star rating
            </label>
          </div>
        </div>
      ))}
    </div>
  );
}

const TRUST_BRAND_PRESETS: { id: string; name: string; src: string }[] = [
  { id: "intel", name: "Intel", src: "/images/course-detail/trust/intel.png" },
  { id: "dell", name: "Dell", src: "/images/course-detail/trust/dell.png" },
  { id: "cisco", name: "Cisco", src: "/images/course-detail/trust/cisco.png" },
  {
    id: "siemens",
    name: "Siemens",
    src: "/images/course-detail/trust/siemens.png",
  },
];

export function TrustLogosEditor({
  value,
  onChange,
  disabled,
}: {
  value: unknown;
  onChange: (next: CourseTrustLogo[]) => void;
  disabled?: boolean;
}) {
  const items: CourseTrustLogo[] = asRecordArray(value).map((v, i) => ({
    id: typeof v.id === "string" && v.id ? v.id : `logo-${i}`,
    name: typeof v.name === "string" ? v.name : "",
    ...(typeof v.src === "string" && v.src ? { src: v.src } : {}),
  }));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold text-slate-800">
          Trust logos
        </span>
        {!disabled ? (
          <div className="flex flex-wrap gap-2">
            {TRUST_BRAND_PRESETS.map((p) => (
              <Button
                key={p.id}
                type="button"
                variant="secondary"
                onClick={() => {
                  if (items.some((x) => x.id === p.id)) return;
                  onChange([...items, { id: p.id, name: p.name, src: p.src }]);
                }}
              >
                + {p.name}
              </Button>
            ))}
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                onChange([...items, { id: newId("logo"), name: "", src: "" }])
              }
            >
              <Plus className="size-3.5" /> Custom logo
            </Button>
          </div>
        ) : null}
      </div>
      <p className="text-xs text-slate-500">
        Logo images are stored in the Media Library (Courses folder). Change an
        image to pick a different upload from the backend.
      </p>
      {items.length === 0 ? (
        <p className="text-xs text-slate-400">
          No logos yet — click a brand preset above.
        </p>
      ) : null}
      {items.map((item, index) => (
        <div
          key={`${item.id}-${index}`}
          className="space-y-3 rounded-xl border border-slate-200 p-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Logo {index + 1}
            </span>
            {!disabled ? (
              <button
                type="button"
                className="cursor-pointer text-xs font-semibold text-red-600 hover:underline"
                onClick={() => onChange(items.filter((_, i) => i !== index))}
              >
                Remove
              </button>
            ) : null}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Display name">
              <Input
                value={item.name}
                disabled={disabled}
                placeholder="Intel"
                onChange={(e) => {
                  const next = [...items];
                  next[index] = { ...item, name: e.target.value };
                  onChange(next);
                }}
              />
            </Field>
            <Field
              label="Brand key (optional)"
              hint="intel / dell / cisco / siemens"
            >
              <Input
                value={item.id}
                disabled={disabled}
                onChange={(e) => {
                  const next = [...items];
                  next[index] = { ...item, id: e.target.value };
                  onChange(next);
                }}
              />
            </Field>
            <div className="sm:col-span-2">
              <MediaPickerField
                label="Logo image"
                folder="courses"
                value={item.src ? { id: item.src, url: item.src } : null}
                onChange={(asset) => {
                  const next = [...items];
                  const src = asset?.url ?? "";
                  next[index] = src
                    ? { ...item, src }
                    : { id: item.id, name: item.name };
                  onChange(next);
                }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Max two partner logos for the course hero strip (under breadcrumbs). */
export function PartnerStripLogosEditor({
  value,
  onChange,
  disabled,
}: {
  value: CoursePartnerLogo[];
  onChange: (next: CoursePartnerLogo[]) => void;
  disabled?: boolean;
}) {
  const slots: CoursePartnerLogo[] = [0, 1].map((index) => {
    const existing = value[index];
    if (existing) return existing;
    return {
      id: `partner-logo-${index + 1}`,
      src: "",
      alt: `Partner logo ${index + 1}`,
    };
  });

  function commit(nextSlots: CoursePartnerLogo[]) {
    onChange(
      nextSlots.map((logo, index) => ({
        ...logo,
        id: logo.id || `partner-logo-${index + 1}`,
        src: logo.src?.trim() ?? "",
        alt: logo.alt || `Partner logo ${index + 1}`,
      })),
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-slate-800">
          Partner logos
        </span>
      </div>
      <p className="text-xs text-slate-500">
        Up to 2 logos. Use Select image to open the Media Library (Courses
        folder). Leave empty if you only want accent/title copy.
      </p>
      {slots.map((item, index) => (
        <div
          key={`partner-logo-slot-${index}`}
          className="space-y-3 rounded-xl border border-slate-200 p-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Logo {index + 1}
            </span>
            {!disabled && item.src ? (
              <button
                type="button"
                className="cursor-pointer text-xs font-semibold text-red-600 hover:underline"
                onClick={() => {
                  const next = [...slots];
                  next[index] = {
                    id: `partner-logo-${index + 1}`,
                    src: "",
                    alt: `Partner logo ${index + 1}`,
                  };
                  commit(next);
                }}
              >
                Remove
              </button>
            ) : null}
          </div>
          <MediaPickerField
            label="Logo image"
            folder="courses"
            disabled={disabled}
            value={item.src ? { id: item.src, url: item.src } : null}
            onChange={(asset) => {
              const next = [...slots];
              next[index] = {
                ...item,
                src: asset?.url ?? "",
                alt: item.alt || asset?.altText || `Partner logo ${index + 1}`,
              };
              commit(next);
            }}
          />
          <Field label="Alt text">
            <Input
              value={item.alt}
              disabled={disabled}
              placeholder="SAFe partner logo"
              onChange={(e) => {
                const next = [...slots];
                next[index] = { ...item, alt: e.target.value };
                commit(next);
              }}
            />
          </Field>
        </div>
      ))}
    </div>
  );
}

/** Simple value + label metrics for the hero left column (icons unused on the public page). */
export function HeroMetricsEditor({
  value,
  onChange,
  disabled,
}: {
  value: CourseTrustStat[];
  onChange: (next: CourseTrustStat[]) => void;
  disabled?: boolean;
}) {
  const filtered = value
    .filter((item) => {
      const id = item.id.toLowerCase();
      const label = item.label.toLowerCase();
      const valueText = item.value.toLowerCase();
      if (id === "mode" || id === "live") return false;
      if (valueText === "live" && /instructor/.test(label)) return false;
      if (/instructor-led/.test(label)) return false;
      return true;
    })
    .slice(0, 2);

  const items =
    filtered.length > 0
      ? filtered
      : DEFAULT_HERO_METRICS.map((stat) => ({ ...stat }));
  const showingDefaults = filtered.length === 0;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-800">
          Hero metrics
        </span>
        {!disabled && items.length < 2 ? (
          <Button
            type="button"
            variant="secondary"
            onClick={() =>
              onChange([
                ...items,
                {
                  id: newId("stat"),
                  icon: "lucide:star",
                  tone: "purple",
                  value: "",
                  label: "",
                },
              ])
            }
          >
            <Plus className="size-3.5" /> Add metric
          </Button>
        ) : null}
      </div>
      <p className="text-xs text-slate-500">
        Max 2 — shown under the left column (e.g. 4.9/5 learner rating · 10,000+
        learners worldwide). Format / instructor-led stay in the info grid.
      </p>
      {showingDefaults ? (
        <p className="text-xs text-amber-700">
          Defaults shown below — edit any field (or Save) to store them on this
          course.
        </p>
      ) : null}
      {items.map((item, index) => (
        <div key={item.id} className="rounded-xl border border-slate-200 p-4">
          <div className="mb-3 flex justify-end">
            {!disabled ? (
              <button
                type="button"
                className="cursor-pointer text-xs font-semibold text-red-600 hover:underline"
                onClick={() => onChange(items.filter((_, i) => i !== index))}
              >
                Remove
              </button>
            ) : null}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Value" hint="Bold part — e.g. 4.9/5">
              <Input
                value={item.value}
                disabled={disabled}
                onChange={(e) => {
                  const next = [...items];
                  next[index] = { ...item, value: e.target.value };
                  onChange(next);
                }}
              />
            </Field>
            <Field label="Label" hint="e.g. learner rating">
              <Input
                value={item.label}
                disabled={disabled}
                onChange={(e) => {
                  const next = [...items];
                  next[index] = { ...item, label: e.target.value };
                  onChange(next);
                }}
              />
            </Field>
          </div>
        </div>
      ))}
    </div>
  );
}
