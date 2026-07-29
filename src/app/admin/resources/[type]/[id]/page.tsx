"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import {
  adminResources,
  adminResourceNested,
  adminReferenceBooks,
  type AdminResourceItem,
  type AdminReferenceBookCategory,
  type ResourceTypeKey,
  type ContentStatus,
  type AdminInterviewQaItem,
  type AdminPracticeSeries,
  type AdminPracticeQuestion,
} from "@/lib/admin-api";
import { Button, Card, Checkbox, Field, Input, PageHeader, Select, Spinner, Textarea } from "@/components/admin/ui";
import { MediaPickerField } from "@/components/admin/MediaPickerField";
import { IconPickerField } from "@/components/admin/IconPickerField";
import { ToneColorPicker } from "@/components/admin/ToneColorPicker";
import { SeoPanel } from "@/components/admin/SeoPanel";
import { ContentActions } from "@/components/admin/ContentActions";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { bustCmsCache } from "@/lib/cms-revalidate";

type FieldConfig =
  | { key: string; label: string; kind: "text" | "number" | "datetime"; hint?: string; placeholder?: string; span?: 1 | 2 }
  | { key: string; label: string; kind: "textarea"; hint?: string; span?: 1 | 2 }
  | { key: string; label: string; kind: "checkbox" }
  | { key: string; label: string; kind: "media"; accept?: string; pickerKind?: "image" | "document"; span?: 1 | 2 }
  | { key: string; label: string; kind: "icon"; span?: 1 | 2 }
  | { key: string; label: string; kind: "tone"; span?: 1 | 2 };

function linesFromJson(value: unknown): string {
  if (Array.isArray(value)) return value.filter((v) => typeof v === "string").join("\n");
  if (typeof value === "string") return value;
  return "";
}

function jsonFromLines(text: unknown): string[] {
  if (typeof text !== "string") return [];
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

function hydrateMeetupItem(data: Partial<AdminResourceItem>): Partial<AdminResourceItem> {
  return {
    ...data,
    agendaText: linesFromJson(data.agenda ?? data.agendaJson),
    whatToExpectText: linesFromJson(data.whatToExpect ?? data.whatToExpectJson),
    takeawaysText: linesFromJson(data.takeaways ?? data.takeawaysJson),
    isFree: data.isFree !== false,
  };
}

function serializeMeetupPayload(item: Partial<AdminResourceItem>) {
  const {
    agendaText,
    whatToExpectText,
    takeawaysText,
    agenda,
    whatToExpect,
    takeaways,
    heroImageUrl,
    dateLabel,
    timeLabelResolved,
    modeNormalized,
    locationLabel,
    isPast,
    ...rest
  } = item as Record<string, unknown>;
  void agenda;
  void whatToExpect;
  void takeaways;
  void heroImageUrl;
  void dateLabel;
  void timeLabelResolved;
  void modeNormalized;
  void locationLabel;
  void isPast;
  return {
    ...rest,
    agendaJson: jsonFromLines(agendaText),
    whatToExpectJson: jsonFromLines(whatToExpectText),
    takeawaysJson: jsonFromLines(takeawaysText),
  };
}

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
  "reference-books": [],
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
    { key: "location", label: "Location", kind: "text", hint: "Venue / Zoom / address line" },
    { key: "city", label: "City", kind: "text", hint: "Used on highlight cards" },
    { key: "mode", label: "Mode", kind: "text", hint: "online / offline / hybrid" },
    { key: "scheduledAt", label: "Scheduled at", kind: "datetime" },
    { key: "timeLabel", label: "Time label", kind: "text", hint: "Optional override, e.g. 06:30 pm – 08:30 pm IST" },
    { key: "durationLabel", label: "Duration label", kind: "text" },
    { key: "seatsLabel", label: "Seats label", kind: "text", hint: "e.g. 40 seats · Limited" },
    { key: "attendeesLabel", label: "Attendees label", kind: "text", hint: "Past meetups — e.g. 92 attendees" },
    { key: "ratingLabel", label: "Rating label", kind: "text", hint: "e.g. 4.9 · Highly rated" },
    { key: "hostName", label: "Host name", kind: "text" },
    { key: "hostRole", label: "Host role", kind: "text" },
    { key: "isFree", label: "Free meetup", kind: "checkbox" },
    { key: "summary", label: "Summary", kind: "textarea", span: 2 },
    { key: "agendaText", label: "Agenda (one per line)", kind: "textarea", span: 2, hint: "Shown in the details popup" },
    {
      key: "whatToExpectText",
      label: "What to expect (one per line)",
      kind: "textarea",
      span: 2,
      hint: "Shown in the details popup",
    },
    {
      key: "takeawaysText",
      label: "Takeaways (one per line)",
      kind: "textarea",
      span: 2,
      hint: "Shown on Recent Meetup Highlights cards",
    },
    { key: "iconKey", label: "Icon", kind: "icon", span: 2 },
    { key: "tone", label: "Tone / color", kind: "tone", span: 2 },
    { key: "heroMediaId", label: "Hero / card image", kind: "media", pickerKind: "image", span: 2 },
  ],
  placements: [
    { key: "company", label: "Company", kind: "text" },
    { key: "roleTitle", label: "Role title", kind: "text" },
    { key: "packageLabel", label: "Package", kind: "text", hint: "e.g. ₹18 LPA" },
    { key: "transitionLabel", label: "Transition", kind: "text", hint: "e.g. BA → Scrum Master" },
    { key: "linkedinHref", label: "LinkedIn URL", kind: "text", span: 2 },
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

type EbookTab = "content" | "seo";

export default function AdminResourceEditorPage() {
  const params = useParams<{ type: string; id: string }>();
  const router = useRouter();
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";
  const type = params.type as ResourceTypeKey;
  const isNew = params.id === "new";

  useEffect(() => {
    if (type === "placements") {
      router.replace("/admin/resources/placements/page-settings");
    } else if (type === "meetups") {
      router.replace("/admin/resources/meetups/page-settings");
    }
  }, [type, router]);

  if (type === "placements" || type === "meetups") {
    return (
      <p className="py-10 text-center text-sm text-slate-500">
        Redirecting to {type === "meetups" ? "meetups" : "placements"} page settings…
      </p>
    );
  }

  const client = adminResources(type);
  const titleKey = TITLE_KEY[type];
  const isEbook = type === "reference-books";

  const [tab, setTab] = useState<EbookTab>("content");
  const [item, setItem] = useState<Partial<AdminResourceItem>>({
    [titleKey]: "",
    slug: "",
    status: "DRAFT",
    iconKey: type === "meetups" ? "lucide:users" : "lucide:book-open",
    tone: "blue",
    isFree: true,
  });
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<AdminReferenceBookCategory[]>([]);

  useEffect(() => {
    if (!isEbook) return;
    let cancelled = false;
    adminReferenceBooks
      .listCategories()
      .then((data) => !cancelled && setCategories(data))
      .catch((err) => !cancelled && toast.error(errorMessage(err, "Could not load categories.")));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  useEffect(() => {
    if (isNew) return;
    let cancelled = false;
    client
      .get(params.id)
      .then((data) => {
        if (cancelled) return;
        setItem(type === "meetups" ? hydrateMeetupItem(data) : data);
      })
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
      if (isEbook) setTab("content");
      return;
    }
    if (isEbook && !item.categoryId) {
      toast.error("Category is required.");
      setTab("content");
      return;
    }
    setSaving(true);
    try {
      const payload = type === "meetups" ? serializeMeetupPayload(item) : { ...item };
      if (isNew) {
        const created = await client.create({ ...payload, slug: item.slug || undefined });
        bustCmsCache();
        toast.success(`${LABELS[type]} created.`);
        router.replace(`/admin/resources/${type}/${created.id}`);
      } else {
        const updated = await client.update(item.id as string, {
          ...payload,
          version: item.version as number,
        });
        setItem(type === "meetups" ? hydrateMeetupItem(updated) : updated);
        bustCmsCache();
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

  const backHref = `/admin/resources/${type}`;

  if (isEbook) {
    return (
      <div>
        <PageHeader
          title={isNew ? "New Ebook" : (item.title as string) || "Ebook"}
          description={isNew ? "Cover, PDF, category, card icon, and SEO." : `/${item.slug}`}
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={backHref}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <ArrowLeft className="size-4" strokeWidth={2} /> Back
              </Link>
              {!isNew && item.id ? (
                <ContentActions
                  item={item as AdminResourceItem}
                  client={client}
                  canManage={canManage}
                  onChange={setItem}
                  onDeleted={() => router.push(backHref)}
                />
              ) : null}
            </div>
          }
        />

        <div className="mb-6 flex flex-wrap gap-2">
          {(
            [
              { key: "content", label: "Content" },
              { key: "seo", label: "SEO" },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                tab === t.key ? "bg-primary-700 text-white" : "bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === "content" ? (
          <div className="space-y-6">
            <Card>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Title" required className="sm:col-span-2">
                  <Input
                    value={(item.title as string) ?? ""}
                    onChange={(e) => setItem((p) => ({ ...p, title: e.target.value }))}
                    disabled={!canManage}
                  />
                </Field>
                <Field label="Slug" hint="Leave blank to auto-generate.">
                  <Input
                    value={(item.slug as string) ?? ""}
                    onChange={(e) => setItem((p) => ({ ...p, slug: e.target.value }))}
                    disabled={!canManage}
                  />
                </Field>
                <Field label="Status">
                  <Select
                    value={(item.status as ContentStatus) ?? "DRAFT"}
                    onChange={(e) => setItem((p) => ({ ...p, status: e.target.value as ContentStatus }))}
                    disabled={!canManage}
                  >
                    <option value="DRAFT">Draft</option>
                    <option value="PUBLISHED">Published</option>
                    <option value="ARCHIVED">Archived</option>
                  </Select>
                </Field>
                <Field label="Category" required className="sm:col-span-2">
                  <Select
                    value={(item.categoryId as string) ?? ""}
                    onChange={(e) => {
                      const categoryId = e.target.value || null;
                      const cat = categories.find((c) => c.id === categoryId);
                      setItem((p) => ({
                        ...p,
                        categoryId,
                        categoryLabel: cat?.label ?? null,
                        tone: (p.tone as string) || cat?.tone || "blue",
                        iconKey: (p.iconKey as string) || cat?.iconKey || "lucide:book-open",
                      }));
                    }}
                    disabled={!canManage}
                  >
                    <option value="">Select category…</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Author">
                  <Input
                    value={(item.author as string) ?? ""}
                    onChange={(e) => setItem((p) => ({ ...p, author: e.target.value }))}
                    disabled={!canManage}
                  />
                </Field>
                <Field label="Format" hint="e.g. PDF, EPUB">
                  <Input
                    value={(item.format as string) ?? ""}
                    onChange={(e) => setItem((p) => ({ ...p, format: e.target.value }))}
                    disabled={!canManage}
                  />
                </Field>
                <Field label="Pages">
                  <Input
                    type="number"
                    value={item.pages == null ? "" : String(item.pages)}
                    onChange={(e) =>
                      setItem((p) => ({
                        ...p,
                        pages: e.target.value === "" ? null : Number(e.target.value),
                      }))
                    }
                    disabled={!canManage}
                  />
                </Field>
                <div className="sm:col-span-2">
                  <ToneColorPicker
                    value={(item.tone as string) ?? "blue"}
                    onChange={(tone) => setItem((p) => ({ ...p, tone }))}
                    disabled={!canManage}
                    hint="Card accent color on the public listing."
                  />
                </div>
                <Field label="Description" className="sm:col-span-2">
                  <Textarea
                    value={(item.description as string) ?? ""}
                    onChange={(e) => setItem((p) => ({ ...p, description: e.target.value }))}
                    disabled={!canManage}
                  />
                </Field>
                <div className="sm:col-span-2">
                  <IconPickerField
                    label="Card icon"
                    hint="Shown as the badge on the ebook card. Same Iconify picker as course categories."
                    value={(item.iconKey as string) ?? "lucide:book-open"}
                    disabled={!canManage}
                    onChange={(icon) => setItem((p) => ({ ...p, iconKey: icon || "lucide:book-open" }))}
                  />
                </div>
                <div className="sm:col-span-2">
                  <MediaPickerField
                    label="Cover image"
                    withAlt
                    kind="image"
                    value={
                      item.coverMediaId
                        ? {
                            id: item.coverMediaId as string,
                            url: (item.coverImageUrl as string) ?? "",
                            altText: (item.coverImageAlt as string) ?? "",
                          }
                        : null
                    }
                    onChange={(asset) =>
                      setItem((p) => ({
                        ...p,
                        coverMediaId: asset?.id ?? null,
                        coverImageUrl: asset?.url ?? null,
                        coverImageAlt: asset?.altText ?? asset?.alt ?? null,
                      }))
                    }
                  />
                </div>
                <div className="sm:col-span-2">
                  <MediaPickerField
                    label="Book file (PDF)"
                    accept="application/pdf"
                    kind="document"
                    value={
                      item.fileMediaId
                        ? { id: item.fileMediaId as string, url: (item.fileUrl as string) ?? "" }
                        : null
                    }
                    onChange={(asset) =>
                      setItem((p) => ({
                        ...p,
                        fileMediaId: asset?.id ?? null,
                        fileUrl: asset?.url ?? null,
                      }))
                    }
                  />
                </div>
              </div>
            </Card>
            {canManage ? (
              <Button loading={saving} onClick={handleSave}>
                {isNew ? "Create ebook" : "Save changes"}
              </Button>
            ) : null}
          </div>
        ) : (
          <SeoPanel entityType="ReferenceBook" entityId={isNew ? null : (item.id as string) ?? null} />
        )}
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={isNew ? `New ${LABELS[type]}` : (item[titleKey] as string) || LABELS[type]}
        description={isNew ? undefined : `/${item.slug}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={backHref}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <ArrowLeft className="size-4" strokeWidth={2} /> Back
            </Link>
            {!isNew && item.id ? (
              <ContentActions
                item={item as AdminResourceItem}
                client={client}
                canManage={canManage}
                onChange={setItem}
                onDeleted={() => router.push(backHref)}
              />
            ) : null}
          </div>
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
                  const previewUrl =
                    field.key === "heroMediaId"
                      ? ((item.heroImageUrl as string) ?? "")
                      : field.key === "photoMediaId"
                        ? ((item.photoUrl as string) ?? "")
                        : "";
                  return (
                    <div key={field.key} className={spanClass || "sm:col-span-2"}>
                      <MediaPickerField
                        label={field.label}
                        accept={field.accept}
                        kind={field.pickerKind}
                        value={mediaId ? { id: mediaId, url: previewUrl } : null}
                        onChange={(asset) =>
                          setItem((p) => ({
                            ...p,
                            [field.key]: asset?.id ?? null,
                            ...(field.key === "heroMediaId" ? { heroImageUrl: asset?.url ?? null } : {}),
                            ...(field.key === "photoMediaId" ? { photoUrl: asset?.url ?? null } : {}),
                          }))
                        }
                      />
                    </div>
                  );
                }
                if (field.kind === "icon") {
                  return (
                    <div key={field.key} className={spanClass || "sm:col-span-2"}>
                      <IconPickerField
                        label={field.label}
                        value={(item[field.key] as string) || "lucide:users"}
                        disabled={!canManage}
                        onChange={(icon) => setItem((p) => ({ ...p, [field.key]: icon || "lucide:users" }))}
                      />
                    </div>
                  );
                }
                if (field.kind === "tone") {
                  return (
                    <div key={field.key} className={spanClass || "sm:col-span-2"}>
                      <ToneColorPicker
                        label={field.label}
                        value={(item[field.key] as string) || "blue"}
                        disabled={!canManage}
                        onChange={(tone) => setItem((p) => ({ ...p, [field.key]: tone }))}
                        allowCustom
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

  async function saveItem(qa: AdminInterviewQaItem) {
    setBusy(true);
    try {
      const updated = await adminResourceNested.updateInterviewQa(gid, qa.id, {
        question: qa.question,
        answer: qa.answer,
        level: qa.level,
        order: qa.order,
      });
      onChange(items.map((i) => (i.id === qa.id ? updated : i)));
      toast.success("Question saved.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function removeItem(qaId: string) {
    if (!confirm("Delete this question?")) return;
    setBusy(true);
    try {
      await adminResourceNested.removeInterviewQa(gid, qaId);
      onChange(items.filter((i) => i.id !== qaId));
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-heading text-base font-bold text-slate-900">Q&amp;A items</h3>
        {canManage ? (
          <Button type="button" variant="secondary" loading={busy} onClick={addItem}>
            <Plus className="size-3.5" /> Add
          </Button>
        ) : null}
      </div>
      <div className="space-y-4">
        {items.map((qa) => (
          <div key={qa.id} className="rounded-xl border border-slate-200 p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Question" className="sm:col-span-2">
                <Input
                  value={qa.question}
                  disabled={!canManage}
                  onChange={(e) => onChange(items.map((i) => (i.id === qa.id ? { ...i, question: e.target.value } : i)))}
                />
              </Field>
              <Field label="Answer" className="sm:col-span-2">
                <Textarea
                  value={qa.answer}
                  disabled={!canManage}
                  onChange={(e) => onChange(items.map((i) => (i.id === qa.id ? { ...i, answer: e.target.value } : i)))}
                />
              </Field>
              <Field label="Level">
                <Select
                  value={qa.level}
                  disabled={!canManage}
                  onChange={(e) =>
                    onChange(items.map((i) => (i.id === qa.id ? { ...i, level: e.target.value as AdminInterviewQaItem["level"] } : i)))
                  }
                >
                  <option value="beginner">Beginner</option>
                  <option value="advanced">Advanced</option>
                </Select>
              </Field>
            </div>
            {canManage ? (
              <div className="mt-3 flex gap-2">
                <Button type="button" variant="secondary" loading={busy} onClick={() => saveItem(qa)}>
                  Save
                </Button>
                <button
                  type="button"
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                  onClick={() => removeItem(qa.id)}
                >
                  <Trash2 className="size-4" /> Delete
                </button>
              </div>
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
        <p className="text-sm text-slate-500">Save this exam first to add series.</p>
      </Card>
    );
  }

  async function addSeries() {
    setBusy(true);
    try {
      const created = await adminResourceNested.addPracticeSeries(examId!, { title: "New series", order: series.length });
      onChange([...series, created]);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-heading text-base font-bold text-slate-900">Practice series</h3>
        {canManage ? (
          <Button type="button" variant="secondary" loading={busy} onClick={addSeries}>
            <Plus className="size-3.5" /> Add series
          </Button>
        ) : null}
      </div>
      {series.length === 0 ? <p className="text-sm text-slate-500">No series yet.</p> : null}
      <ul className="space-y-2">
        {series.map((s) => (
          <li key={s.id} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-800">
            {s.title}
            <span className="ml-2 text-xs font-normal text-slate-400">{s.questions?.length ?? 0} questions</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
