"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import {
  adminResources,
  adminResourceNested,
  type AdminResourceItem,
  type ResourceTypeKey,
  type ContentStatus,
  type AdminInterviewQaItem,
  type AdminPracticeSeries,
  type AdminPracticeQuestion,
} from "@/lib/admin-api";
import { Button, Card, Checkbox, Field, Input, PageHeader, Select, Spinner, Textarea } from "@/components/admin/ui";
import { MediaPickerField } from "@/components/admin/MediaPickerField";
import { SeoPanel } from "@/components/admin/SeoPanel";
import { ContentActions } from "@/components/admin/ContentActions";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";

type FieldConfig =
  | { key: string; label: string; kind: "text" | "number" | "datetime"; hint?: string; placeholder?: string; span?: 1 | 2 }
  | { key: string; label: string; kind: "textarea"; hint?: string; span?: 1 | 2 }
  | { key: string; label: string; kind: "checkbox" }
  | { key: string; label: string; kind: "media"; accept?: string; pickerKind?: "image" | "document"; span?: 1 | 2 };

const SEO_ENTITY_TYPE: Record<ResourceTypeKey, string> = {
  "reference-books": "ReferenceBook",
  "interview-questions": "InterviewGuide",
  "practice-exams": "PracticeExam",
  webinars: "Webinar",
  meetups: "Meetup",
  placements: "PlacementStory",
};

const TITLE_KEY: Record<ResourceTypeKey, string> = {
  "reference-books": "title",
  "interview-questions": "title",
  "practice-exams": "title",
  webinars: "title",
  meetups: "title",
  placements: "name",
};

const LABELS: Record<ResourceTypeKey, string> = {
  "reference-books": "Reference Book",
  "interview-questions": "Interview Question Guide",
  "practice-exams": "Practice Exam",
  webinars: "Webinar",
  meetups: "Meetup",
  placements: "Placement Story",
};

const FIELDS: Record<ResourceTypeKey, FieldConfig[]> = {
  "reference-books": [
    { key: "author", label: "Author", kind: "text" },
    { key: "categoryLabel", label: "Category label", kind: "text", hint: "e.g. Certification Guide" },
    { key: "format", label: "Format", kind: "text", hint: "e.g. PDF, EPUB" },
    { key: "pages", label: "Pages", kind: "number" },
    { key: "description", label: "Description", kind: "textarea", span: 2 },
    { key: "coverMediaId", label: "Cover image", kind: "media", pickerKind: "image", span: 2 },
    { key: "fileMediaId", label: "Book file (PDF)", kind: "media", accept: "application/pdf", pickerKind: "document", span: 2 },
  ],
  "interview-questions": [
    { key: "categoryLabel", label: "Category label", kind: "text" },
    { key: "readTime", label: "Read time", kind: "text", hint: "e.g. 10 min read" },
    { key: "description", label: "Description", kind: "textarea", span: 2 },
    { key: "heroMediaId", label: "Hero image", kind: "media", pickerKind: "image", span: 2 },
  ],
  "practice-exams": [
    { key: "categoryLabel", label: "Category label", kind: "text" },
    { key: "durationMinutes", label: "Duration (minutes)", kind: "number" },
    { key: "description", label: "Description", kind: "textarea", span: 2 },
  ],
  webinars: [
    { key: "topic", label: "Topic", kind: "text" },
    { key: "durationLabel", label: "Duration label", kind: "text", hint: "e.g. 60 mins" },
    { key: "scheduledAt", label: "Scheduled at", kind: "datetime" },
    { key: "isRecorded", label: "Already recorded (on-demand)", kind: "checkbox" },
    { key: "speakerName", label: "Speaker name", kind: "text" },
    { key: "speakerRole", label: "Speaker role", kind: "text" },
    { key: "heroMediaId", label: "Hero image", kind: "media", pickerKind: "image", span: 2 },
  ],
  meetups: [
    { key: "topic", label: "Topic", kind: "text" },
    { key: "location", label: "Location", kind: "text" },
    { key: "mode", label: "Mode", kind: "text", hint: "Online / In-person / Hybrid" },
    { key: "scheduledAt", label: "Scheduled at", kind: "datetime" },
    { key: "durationLabel", label: "Duration label", kind: "text" },
    { key: "summary", label: "Summary", kind: "textarea", span: 2 },
    { key: "heroMediaId", label: "Hero image", kind: "media", pickerKind: "image", span: 2 },
  ],
  placements: [
    { key: "company", label: "Company", kind: "text" },
    { key: "roleTitle", label: "Role title", kind: "text" },
    { key: "packageLabel", label: "Package", kind: "text", hint: "e.g. ₹18 LPA" },
    { key: "quote", label: "Quote", kind: "textarea", span: 2 },
    { key: "photoMediaId", label: "Photo", kind: "media", pickerKind: "image", span: 2 },
  ],
};

function toDateTimeInputValue(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export default function AdminResourceEditorPage() {
  const params = useParams<{ type: string; id: string }>();
  const router = useRouter();
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";
  const type = params.type as ResourceTypeKey;
  const isNew = params.id === "new";
  const client = adminResources(type);
  const titleKey = TITLE_KEY[type];

  const [item, setItem] = useState<Partial<AdminResourceItem>>({ [titleKey]: "", slug: "", status: "DRAFT" });
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isNew) return;
    let cancelled = false;
    client
      .get(params.id)
      .then((data) => !cancelled && setItem(data))
      .catch((err) => !cancelled && toast.error(errorMessage(err, "Could not load item.")))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id, isNew, type]);

  async function handleSave() {
    const titleValue = item[titleKey] as string | undefined;
    if (!titleValue) {
      toast.error(`${titleKey === "name" ? "Name" : "Title"} is required.`);
      return;
    }
    setSaving(true);
    try {
      if (isNew) {
        const created = await client.create({ ...item, slug: item.slug || undefined });
        toast.success(`${LABELS[type]} created.`);
        router.replace(`/admin/resources/${type}/${created.id}`);
      } else {
        const updated = await client.update(item.id as string, { ...item, version: item.version as number });
        setItem(updated);
        toast.success("Saved.");
      }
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
      <PageHeader
        title={isNew ? `New ${LABELS[type]}` : (item[titleKey] as string) || LABELS[type]}
        description={isNew ? undefined : `/${item.slug}`}
        actions={
          !isNew && item.id ? (
            <ContentActions item={item as AdminResourceItem} client={client} canManage={canManage} onChange={setItem} onDeleted={() => router.push("/admin/resources")} />
          ) : null
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label={titleKey === "name" ? "Name" : "Title"} required className="sm:col-span-2">
                <Input value={(item[titleKey] as string) ?? ""} onChange={(e) => setItem((p) => ({ ...p, [titleKey]: e.target.value }))} disabled={!canManage} />
              </Field>
              <Field label="Slug" hint="Leave blank to auto-generate.">
                <Input value={(item.slug as string) ?? ""} onChange={(e) => setItem((p) => ({ ...p, slug: e.target.value }))} disabled={!canManage} />
              </Field>
              <Field label="Status">
                <Select value={(item.status as ContentStatus) ?? "DRAFT"} onChange={(e) => setItem((p) => ({ ...p, status: e.target.value as ContentStatus }))} disabled={!canManage}>
                  <option value="DRAFT">Draft</option>
                  <option value="PUBLISHED">Published</option>
                  <option value="ARCHIVED">Archived</option>
                </Select>
              </Field>

              {FIELDS[type].map((field) => {
                const spanClass = "span" in field && field.span === 2 ? "sm:col-span-2" : "";
                if (field.kind === "checkbox") {
                  return (
                    <div key={field.key} className={spanClass}>
                      <Checkbox
                        label={field.label}
                        checked={!!item[field.key]}
                        onChange={(e) => setItem((p) => ({ ...p, [field.key]: e.target.checked }))}
                        disabled={!canManage}
                      />
                    </div>
                  );
                }
                if (field.kind === "media") {
                  const mediaId = item[field.key] as string | null | undefined;
                  return (
                    <div key={field.key} className={spanClass || "sm:col-span-2"}>
                      <MediaPickerField
                        label={field.label}
                        accept={field.accept}
                        kind={field.pickerKind}
                        value={mediaId ? { id: mediaId, url: "" } : null}
                        onChange={(asset) => setItem((p) => ({ ...p, [field.key]: asset?.id ?? null }))}
                      />
                    </div>
                  );
                }
                if (field.kind === "textarea") {
                  return (
                    <Field key={field.key} label={field.label} hint={field.hint} className={spanClass}>
                      <Textarea value={(item[field.key] as string) ?? ""} onChange={(e) => setItem((p) => ({ ...p, [field.key]: e.target.value }))} disabled={!canManage} />
                    </Field>
                  );
                }
                return (
                  <Field key={field.key} label={field.label} hint={field.hint} className={spanClass}>
                    <Input
                      type={field.kind === "number" ? "number" : field.kind === "datetime" ? "datetime-local" : "text"}
                      value={field.kind === "datetime" ? toDateTimeInputValue(item[field.key] as string | null) : ((item[field.key] as string | number) ?? "")}
                      onChange={(e) =>
                        setItem((p) => ({
                          ...p,
                          [field.key]:
                            field.kind === "number"
                              ? e.target.value === ""
                                ? null
                                : Number(e.target.value)
                              : field.kind === "datetime"
                                ? e.target.value
                                  ? new Date(e.target.value).toISOString()
                                  : null
                                : e.target.value,
                        }))
                      }
                      disabled={!canManage}
                      placeholder={field.kind === "text" ? field.placeholder : undefined}
                    />
                  </Field>
                );
              })}
            </div>
          </Card>

          {type === "interview-questions" ? (
            <InterviewQaCard guideId={item.id as string | undefined} items={item.qaItems ?? []} canManage={canManage} onChange={(qaItems) => setItem((p) => ({ ...p, qaItems }))} />
          ) : null}

          {type === "practice-exams" ? (
            <PracticeSeriesCard examId={item.id as string | undefined} series={item.series ?? []} canManage={canManage} onChange={(series) => setItem((p) => ({ ...p, series }))} />
          ) : null}

          {canManage ? (
            <Button loading={saving} onClick={handleSave}>
              {isNew ? "Create" : "Save changes"}
            </Button>
          ) : null}
        </div>

        <div className="space-y-6">
          <SeoPanel entityType={SEO_ENTITY_TYPE[type]} entityId={isNew ? null : (item.id as string) ?? null} />
        </div>
      </div>
    </div>
  );
}

function InterviewQaCard({
  guideId,
  items,
  canManage,
  onChange,
}: {
  guideId?: string;
  items: AdminInterviewQaItem[];
  canManage: boolean;
  onChange: (items: AdminInterviewQaItem[]) => void;
}) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  if (!guideId) {
    return (
      <Card>
        <p className="text-sm text-slate-500">Save this guide first to add questions.</p>
      </Card>
    );
  }
  const gid: string = guideId;

  async function addItem() {
    setBusy(true);
    try {
      const qa = await adminResourceNested.addInterviewQa(gid, { question: "", answer: "", level: "beginner", order: items.length });
      onChange([...items, qa]);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function updateItem(id: string, data: Partial<AdminInterviewQaItem>) {
    try {
      const updated = await adminResourceNested.updateInterviewQa(gid, id, data);
      onChange(items.map((i) => (i.id === id ? updated : i)));
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  async function removeItem(id: string) {
    try {
      await adminResourceNested.removeInterviewQa(gid, id);
      onChange(items.filter((i) => i.id !== id));
      toast.success("Removed.");
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  return (
    <Card>
      <div className="flex items-center justify-between">
        <h3 className="font-heading text-sm font-bold text-slate-900">Questions &amp; Answers</h3>
        {canManage ? (
          <Button variant="secondary" loading={busy} onClick={addItem}>
            <Plus className="size-4" /> Add question
          </Button>
        ) : null}
      </div>
      <div className="mt-4 space-y-3">
        {items.length === 0 ? <p className="text-sm text-slate-400">No questions yet.</p> : null}
        {items.map((qa) => (
          <div key={qa.id} className="space-y-2 rounded-lg border border-slate-200 p-3">
            <div className="flex gap-2">
              <Input className="flex-1" placeholder="Question" value={qa.question} onChange={(e) => updateItem(qa.id, { question: e.target.value })} disabled={!canManage} />
              <Select value={qa.level} onChange={(e) => updateItem(qa.id, { level: e.target.value as "beginner" | "advanced" })} className="w-36" disabled={!canManage}>
                <option value="beginner">Beginner</option>
                <option value="advanced">Advanced</option>
              </Select>
            </div>
            <Textarea placeholder="Answer" value={qa.answer} onChange={(e) => updateItem(qa.id, { answer: e.target.value })} disabled={!canManage} />
            {canManage ? (
              <Button variant="ghost" className="text-red-600 hover:bg-red-50" onClick={() => removeItem(qa.id)}>
                <Trash2 className="size-3.5" /> Remove
              </Button>
            ) : null}
          </div>
        ))}
      </div>
    </Card>
  );
}

function PracticeSeriesCard({
  examId,
  series,
  canManage,
  onChange,
}: {
  examId?: string;
  series: AdminPracticeSeries[];
  canManage: boolean;
  onChange: (series: AdminPracticeSeries[]) => void;
}) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  if (!examId) {
    return (
      <Card>
        <p className="text-sm text-slate-500">Save this exam first to add question series.</p>
      </Card>
    );
  }
  const eid: string = examId;

  async function addSeries() {
    setBusy(true);
    try {
      const s = await adminResourceNested.addPracticeSeries(eid, { title: "New series", order: series.length });
      onChange([...series, { ...s, questions: [] }]);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <div className="flex items-center justify-between">
        <h3 className="font-heading text-sm font-bold text-slate-900">Question Series</h3>
        {canManage ? (
          <Button variant="secondary" loading={busy} onClick={addSeries}>
            <Plus className="size-4" /> Add series
          </Button>
        ) : null}
      </div>
      <p className="mt-1 text-xs text-slate-500">
        Series and questions can be added here, but not edited afterward (the backend only exposes add endpoints for practice content) — double-check
        wording before adding.
      </p>
      <div className="mt-4 space-y-4">
        {series.length === 0 ? <p className="text-sm text-slate-400">No series yet.</p> : null}
        {series.map((s) => (
          <PracticeSeriesRow key={s.id} examId={eid} series={s} canManage={canManage} onQuestionAdded={(q) => onChange(series.map((row) => (row.id === s.id ? { ...row, questions: [...(row.questions ?? []), q] } : row)))} />
        ))}
      </div>
    </Card>
  );
}

function PracticeSeriesRow({
  examId,
  series,
  canManage,
  onQuestionAdded,
}: {
  examId: string;
  series: AdminPracticeSeries;
  canManage: boolean;
  onQuestionAdded: (q: AdminPracticeQuestion) => void;
}) {
  const toast = useToast();
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correctIndex, setCorrectIndex] = useState(0);
  const [explanation, setExplanation] = useState("");

  async function handleAddQuestion() {
    const filled = options.map((label, i) => ({ id: String.fromCharCode(97 + i), label })).filter((o) => o.label.trim());
    if (!prompt.trim() || filled.length < 2) {
      toast.error("A prompt and at least 2 options are required.");
      return;
    }
    setSaving(true);
    try {
      const q = await adminResourceNested.addPracticeQuestion(examId, series.id, {
        prompt,
        optionsJson: filled,
        correctOptionId: filled[correctIndex]?.id ?? filled[0].id,
        explanation: explanation || undefined,
      });
      onQuestionAdded(q);
      setPrompt("");
      setOptions(["", "", "", ""]);
      setCorrectIndex(0);
      setExplanation("");
      setAdding(false);
      toast.success("Question added.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-lg border border-slate-200 p-3">
      <p className="font-semibold text-slate-800">{series.title}</p>
      <p className="text-xs text-slate-500">{(series.questions ?? []).length} questions</p>
      <ul className="mt-2 space-y-1">
        {(series.questions ?? []).map((q) => (
          <li key={q.id} className="text-xs text-slate-600">
            • {q.prompt}
          </li>
        ))}
      </ul>

      {adding ? (
        <div className="mt-3 space-y-2 rounded-lg bg-slate-50 p-3">
          <Field label="Prompt">
            <Textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} />
          </Field>
          {options.map((opt, i) => (
            <div key={i} className="flex items-center gap-2">
              <input type="radio" name={`correct-${series.id}`} checked={correctIndex === i} onChange={() => setCorrectIndex(i)} className="size-4" />
              <Input
                placeholder={`Option ${i + 1}${i < 2 ? " (required)" : ""}`}
                value={opt}
                onChange={(e) => setOptions((prev) => prev.map((o, idx) => (idx === i ? e.target.value : o)))}
              />
            </div>
          ))}
          <Field label="Explanation (optional)">
            <Textarea value={explanation} onChange={(e) => setExplanation(e.target.value)} />
          </Field>
          <div className="flex gap-2">
            <Button loading={saving} onClick={handleAddQuestion}>
              Save question
            </Button>
            <Button variant="ghost" onClick={() => setAdding(false)}>
              Cancel
            </Button>
          </div>
        </div>
      ) : canManage ? (
        <Button variant="ghost" className="mt-2" onClick={() => setAdding(true)}>
          <Plus className="size-3.5" /> Add question
        </Button>
      ) : null}
    </div>
  );
}
