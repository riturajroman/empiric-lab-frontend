"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";
import {
  adminResources,
  adminResourceNested,
  adminFreeEbooks,
  adminFreeTools,
  adminReferenceBooks,
  adminInterviewQuestions,
  adminPracticeExams,
  adminPodcasts,
  type AdminResourceItem,
  type AdminReferenceBookCategory,
  type AdminInterviewQuestionCategory,
  type AdminPracticeExamCategory,
  type AdminPodcastCategory,
  type ResourceTypeKey,
  type ContentStatus,
  type AdminInterviewQaItem,
  type AdminPracticeSeries,
  type AdminPracticeQuestion,
} from "@/lib/admin-api";
import {
  Button,
  Card,
  Checkbox,
  Field,
  Input,
  PageHeader,
  Select,
  Spinner,
  Textarea,
} from "@/components/admin/ui";
import { AdminDraftStatus } from "@/components/admin/AdminDraftStatus";
import { MediaPickerField } from "@/components/admin/MediaPickerField";
import { AudioVideoPickerField } from "@/components/admin/AudioVideoPickerField";
import {
  PdfMediaListField,
  type CoursePdfItem,
} from "@/components/admin/PdfMediaListField";
import { IconPickerField } from "@/components/admin/IconPickerField";
import { ToneColorPicker } from "@/components/admin/ToneColorPicker";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { SeoPanel } from "@/components/admin/SeoPanel";
import { ContentActions } from "@/components/admin/ContentActions";
import CmsRichHtml, {
  looksLikeHtml,
  paragraphsToHtml,
} from "@/components/ui/CmsRichHtml";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { bustCmsCache } from "@/lib/cms-revalidate";
import { takeAdminDraftValue } from "@/lib/admin-editor-draft";
import { ensureAdminSession } from "@/lib/auth-session";
import { useAdminEditorDraft } from "@/hooks/useAdminEditorDraft";

type FieldConfig =
  | {
      key: string;
      label: string;
      kind: "text" | "number" | "datetime";
      hint?: string;
      placeholder?: string;
      span?: 1 | 2;
    }
  | {
      key: string;
      label: string;
      kind: "textarea";
      hint?: string;
      span?: 1 | 2;
    }
  | { key: string; label: string; kind: "checkbox" }
  | {
      key: string;
      label: string;
      kind: "media";
      accept?: string;
      pickerKind?: "image" | "document";
      span?: 1 | 2;
      hint?: string;
    }
  | { key: string; label: string; kind: "icon"; span?: 1 | 2 }
  | { key: string; label: string; kind: "tone"; span?: 1 | 2 };

function linesFromJson(value: unknown): string {
  if (Array.isArray(value))
    return value.filter((v) => typeof v === "string").join("\n");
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

function asObj(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function asArr(value: unknown): Record<string, unknown>[] {
  return Array.isArray(value)
    ? (value as Record<string, unknown>[]).filter(
        (v) => v && typeof v === "object",
      )
    : [];
}

function strOf(obj: Record<string, unknown>, key: string): string {
  const v = obj[key];
  return typeof v === "string" ? v : "";
}

function hydrateMeetupItem(
  data: Partial<AdminResourceItem>,
): Partial<AdminResourceItem> {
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
  "free-ebooks": "FreeEbook",
  "reference-books": "ReferenceBook",
  "free-tools-and-techniques": "FreeTool",
  "interview-questions": "InterviewGuide",
  "practice-exams": "PracticeExam",
  webinars: "Webinar",
  meetups: "Meetup",
  placements: "PlacementStory",
  podcasts: "Podcast",
};

const TITLE_KEY: Record<ResourceTypeKey, string> = {
  "free-ebooks": "title",
  "reference-books": "title",
  "free-tools-and-techniques": "title",
  "interview-questions": "title",
  "practice-exams": "title",
  webinars: "title",
  meetups: "title",
  placements: "name",
  podcasts: "title",
};

const LABELS: Record<ResourceTypeKey, string> = {
  "free-ebooks": "Free E-Book",
  "reference-books": "Reference Book",
  "free-tools-and-techniques": "Free Tool",
  "interview-questions": "Interview Question Guide",
  "practice-exams": "Practice Exam",
  webinars: "Webinar",
  meetups: "Meetup",
  placements: "Placement Story",
  podcasts: "Podcast",
};

const FIELDS: Record<ResourceTypeKey, FieldConfig[]> = {
  "free-ebooks": [],
  "reference-books": [],
  "free-tools-and-techniques": [],
  podcasts: [],
  "interview-questions": [
    {
      key: "description",
      label: "Description",
      kind: "textarea",
      span: 2,
      hint: "Shown under the title on the detail page hero.",
    },
    {
      key: "heroImageAlt",
      label: "Hero image alt text",
      kind: "text",
      span: 2,
    },
    { key: "iconKey", label: "Card / hero icon", kind: "icon", span: 2 },
    { key: "tone", label: "Card accent color", kind: "tone", span: 2 },
    {
      key: "heroMediaId",
      label: "Hero image",
      kind: "media",
      pickerKind: "image",
      span: 2,
      hint: "Shown on the detail page hero, next to the title.",
    },
  ],
  "practice-exams": [
    {
      key: "durationMinutes",
      label: "Duration (minutes)",
      kind: "number",
      hint: "e.g. 60 — applied to the card, detail hero, and live test timer.",
    },
    {
      key: "description",
      label: "Description",
      kind: "textarea",
      span: 2,
      hint: "Shown under the title on the detail page hero.",
    },
    {
      key: "heroImageAlt",
      label: "Hero image alt text",
      kind: "text",
      span: 2,
    },
    { key: "iconKey", label: "Card / hero icon", kind: "icon", span: 2 },
    { key: "tone", label: "Card accent color", kind: "tone", span: 2 },
    {
      key: "heroMediaId",
      label: "Hero image",
      kind: "media",
      pickerKind: "image",
      span: 2,
      hint: "Shown on the detail page hero, next to the title.",
    },
  ],
  webinars: [
    { key: "topic", label: "Topic", kind: "text" },
    {
      key: "durationLabel",
      label: "Duration label",
      kind: "text",
      hint: "e.g. 60 minutes",
    },
    {
      key: "scheduledAt",
      label: "Scheduled at",
      kind: "datetime",
      hint: "Date and time shown on cards and used for the countdown.",
    },
    {
      key: "timeLabel",
      label: "Time label",
      kind: "text",
      hint: "Optional override, e.g. 06:30 pm – 08:30 pm IST",
    },
    { key: "isFree", label: "Free to attend", kind: "checkbox" },
    { key: "speakerName", label: "Speaker name", kind: "text" },
    { key: "speakerRole", label: "Speaker role", kind: "text" },
    {
      key: "meetingUrl",
      label: "Webinar meeting link (optional)",
      kind: "text",
      span: 2,
      hint: "e.g. Zoom, Google Meet, MS Teams URL. Sent to registered attendees upon registration and included in the 30-min reminder email.",
    },
    {
      key: "headline",
      label: "Detail page headline",
      kind: "textarea",
      span: 2,
      hint: "The bold hook line on the detail hero.",
    },
    {
      key: "description",
      label: "Short description",
      kind: "textarea",
      span: 2,
      hint: "Shown on the card and used as the detail meta description.",
    },
    {
      key: "heroMediaId",
      label: "Card / detail image",
      kind: "media",
      pickerKind: "image",
      span: 2,
      hint: "Used on listing cards and the detail hero.",
    },
  ],
  meetups: [
    { key: "topic", label: "Topic", kind: "text" },
    {
      key: "location",
      label: "Location",
      kind: "text",
      hint: "Venue / Zoom / address line",
    },
    {
      key: "city",
      label: "City",
      kind: "text",
      hint: "Used on highlight cards",
    },
    {
      key: "mode",
      label: "Mode",
      kind: "text",
      hint: "online / offline / hybrid",
    },
    { key: "scheduledAt", label: "Scheduled at", kind: "datetime" },
    {
      key: "timeLabel",
      label: "Time label",
      kind: "text",
      hint: "Optional override, e.g. 06:30 pm – 08:30 pm IST",
    },
    { key: "durationLabel", label: "Duration label", kind: "text" },
    {
      key: "seatsLabel",
      label: "Seats label",
      kind: "text",
      hint: "e.g. 40 seats · Limited",
    },
    {
      key: "attendeesLabel",
      label: "Attendees label",
      kind: "text",
      hint: "Past meetups — e.g. 92 attendees",
    },
    {
      key: "ratingLabel",
      label: "Rating label",
      kind: "text",
      hint: "e.g. 4.9 · Highly rated",
    },
    { key: "hostName", label: "Host name", kind: "text" },
    { key: "hostRole", label: "Host role", kind: "text" },
    { key: "isFree", label: "Free meetup", kind: "checkbox" },
    { key: "summary", label: "Summary", kind: "textarea", span: 2 },
    {
      key: "agendaText",
      label: "Agenda (one per line)",
      kind: "textarea",
      span: 2,
      hint: "Shown in the details popup",
    },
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
    {
      key: "heroMediaId",
      label: "Hero / card image",
      kind: "media",
      pickerKind: "image",
      span: 2,
    },
  ],
  placements: [
    { key: "company", label: "Company", kind: "text" },
    { key: "roleTitle", label: "Role title", kind: "text" },
    {
      key: "packageLabel",
      label: "Package",
      kind: "text",
      hint: "e.g. ₹18 LPA",
    },
    {
      key: "transitionLabel",
      label: "Transition",
      kind: "text",
      hint: "e.g. BA → Scrum Master",
    },
    { key: "linkedinHref", label: "LinkedIn URL", kind: "text", span: 2 },
    { key: "quote", label: "Quote", kind: "textarea", span: 2 },
    {
      key: "photoMediaId",
      label: "Photo",
      kind: "media",
      pickerKind: "image",
      span: 2,
    },
  ],
};

function toDateTimeInputValue(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

type EbookTab = "content" | "seo";
type InterviewTab = "basics" | "copy" | "qa" | "seo";
type WebinarTab = "basics" | "copy" | "seo";
type PracticeExamTab = "basics" | "copy" | "series" | "seo";

const INTERVIEW_TABS: { key: InterviewTab; label: string }[] = [
  { key: "basics", label: "Basics" },
  { key: "copy", label: "Detail copy" },
  { key: "qa", label: "Q&A" },
  { key: "seo", label: "SEO" },
];

const PRACTICE_EXAM_TABS: { key: PracticeExamTab; label: string }[] = [
  { key: "basics", label: "Basics" },
  { key: "copy", label: "Detail copy" },
  { key: "series", label: "Series" },
  { key: "seo", label: "SEO" },
];

const WEBINAR_TABS: { key: WebinarTab; label: string }[] = [
  { key: "basics", label: "Basics" },
  { key: "copy", label: "Detail copy" },
  { key: "seo", label: "SEO" },
];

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

  const client = adminResources(type);
  const titleKey = TITLE_KEY[type];
  const isEbook =
    type === "free-ebooks" ||
    type === "reference-books" ||
    type === "free-tools-and-techniques";
  const emptyItem: Partial<AdminResourceItem> = {
    [titleKey]: "",
    slug: "",
    status: "DRAFT",
    iconKey: "lucide:book-open",
    tone: "blue",
    isFree: true,
  };

  const draftKey = `resource:${type}:${isNew ? "new" : String(params.id)}`;
  const [tab, setTab] = useState<EbookTab>("content");
  const [iqTab, setIqTab] = useState<InterviewTab>("basics");
  const [webinarTab, setWebinarTab] = useState<WebinarTab>("basics");
  const [peTab, setPeTab] = useState<PracticeExamTab>("basics");
  const [item, setItem] = useState<Partial<AdminResourceItem>>(() => {
    if (isNew) {
      const restored = takeAdminDraftValue<Partial<AdminResourceItem>>(draftKey);
      if (restored) {
        return { ...emptyItem, ...restored.value };
      }
    }
    return emptyItem;
  });
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [hydrated, setHydrated] = useState(isNew);
  const draftRestoreToastedRef = useRef(false);
  const {
    dirty,
    draftSavedAt,
    setBaseline,
    markSaved,
    noteRestored,
    persistNow,
  } = useAdminEditorDraft<Partial<AdminResourceItem>>({
    draftKey,
    value: item,
    hydrated,
    version: typeof item.version === "number" ? item.version : null,
  });
  const [categories, setCategories] = useState<AdminReferenceBookCategory[]>(
    [],
  );
  const [iqCategories, setIqCategories] = useState<
    AdminInterviewQuestionCategory[]
  >([]);
  const [peCategories, setPeCategories] = useState<AdminPracticeExamCategory[]>(
    [],
  );
  const [podcastCategories, setPodcastCategories] = useState<
    AdminPodcastCategory[]
  >([]);
  const isInterviewQuestion = type === "interview-questions";
  const isPracticeExam = type === "practice-exams";
  const isPodcast = type === "podcasts";
  const isWebinar = type === "webinars";
  const isRefBook = type === "reference-books";
  const [cancelling, setCancelling] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  async function handleCancelWebinar() {
    if (!item.id) return;
    setCancelling(true);
    try {
      await adminResources("webinars").cancelWebinar(item.id);
      setItem((p) => ({ ...p, status: "ARCHIVED" }));
      bustCmsCache();
      toast.success("Webinar cancelled and cancellation notification sent.");
      setShowCancelConfirm(false);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setCancelling(false);
    }
  }

  function renderFieldConfigs(fields: FieldConfig[]) {
    return fields.map((field) => {
      const spanClass =
        "span" in field && field.span === 2 ? "sm:col-span-2" : "";
      if (field.kind === "checkbox") {
        return (
          <div key={field.key} className={spanClass}>
            <Checkbox
              label={field.label}
              checked={!!item[field.key]}
              onChange={(e) =>
                setItem((p) => ({ ...p, [field.key]: e.target.checked }))
              }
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
                  ...(field.key === "heroMediaId"
                    ? { heroImageUrl: asset?.url ?? null }
                    : {}),
                  ...(field.key === "photoMediaId"
                    ? { photoUrl: asset?.url ?? null }
                    : {}),
                }))
              }
            />
            {field.hint ? (
              <p className="mt-1.5 text-xs text-slate-500">{field.hint}</p>
            ) : null}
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
              onChange={(icon) =>
                setItem((p) => ({ ...p, [field.key]: icon || "lucide:users" }))
              }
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
          <Field
            key={field.key}
            label={field.label}
            hint={field.hint}
            className={spanClass}
          >
            <Textarea
              value={(item[field.key] as string) ?? ""}
              onChange={(e) =>
                setItem((p) => ({ ...p, [field.key]: e.target.value }))
              }
              disabled={!canManage}
            />
          </Field>
        );
      }
      return (
        <Field
          key={field.key}
          label={field.label}
          hint={field.hint}
          className={spanClass}
        >
          <Input
            type={
              field.kind === "number"
                ? "number"
                : field.kind === "datetime"
                  ? "datetime-local"
                  : "text"
            }
            value={
              field.kind === "datetime"
                ? toDateTimeInputValue(item[field.key] as string | null)
                : ((item[field.key] as string | number) ?? "")
            }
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
    });
  }

  useEffect(() => {
    if (!isEbook) return;
    let cancelled = false;
    const loader =
      type === "free-ebooks"
        ? adminFreeEbooks.listCategories()
        : type === "free-tools-and-techniques"
          ? adminFreeTools.listCategories()
          : adminReferenceBooks.listCategories();
    loader
      .then((data) => !cancelled && setCategories(data))
      .catch(
        (err) =>
          !cancelled &&
          toast.error(errorMessage(err, "Could not load categories.")),
      );
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  useEffect(() => {
    if (!isInterviewQuestion) return;
    let cancelled = false;
    adminInterviewQuestions
      .listCategories()
      .then((data) => !cancelled && setIqCategories(data))
      .catch(
        (err) =>
          !cancelled &&
          toast.error(errorMessage(err, "Could not load categories.")),
      );
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  useEffect(() => {
    if (!isPracticeExam) return;
    let cancelled = false;
    adminPracticeExams
      .listCategories()
      .then((data) => !cancelled && setPeCategories(data))
      .catch(
        (err) =>
          !cancelled &&
          toast.error(errorMessage(err, "Could not load categories.")),
      );
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  useEffect(() => {
    if (!isPodcast) return;
    let cancelled = false;
    adminPodcasts
      .listCategories()
      .then((data) => !cancelled && setPodcastCategories(data))
      .catch(
        (err) =>
          !cancelled &&
          toast.error(errorMessage(err, "Could not load categories.")),
      );
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  useEffect(() => {
    if (isNew) {
      const restored =
        takeAdminDraftValue<Partial<AdminResourceItem>>(draftKey);
      if (restored) {
        noteRestored(emptyItem, restored.updatedAt);
        if (!draftRestoreToastedRef.current) {
          draftRestoreToastedRef.current = true;
          toast.success("Restored your unsaved resource draft.");
        }
      } else {
        setBaseline(emptyItem);
      }
      return;
    }
    let cancelled = false;
    client
      .get(params.id)
      .then((data) => {
        if (cancelled) return;
        const serverItem = data;
        const restored = takeAdminDraftValue<Partial<AdminResourceItem>>(
          draftKey,
          typeof serverItem.version === "number" ? serverItem.version : null,
        );
        if (restored) {
          setItem(restored.value);
          noteRestored(serverItem, restored.updatedAt);
          if (!draftRestoreToastedRef.current) {
            draftRestoreToastedRef.current = true;
            toast.success(
              "Restored your unsaved resource draft — click Save when ready.",
            );
          }
        } else {
          setItem(serverItem);
          setBaseline(serverItem);
        }
        setHydrated(true);
      })
      .catch(
        (err) =>
          !cancelled && toast.error(errorMessage(err, "Could not load item.")),
      )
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
    if (isEbook && !isRefBook) {
      const pdfIds = Array.isArray(item.ebookMediaIds)
        ? (item.ebookMediaIds as unknown[]).filter(
            (id) => typeof id === "string" && id.trim(),
          )
        : [];
      if (
        pdfIds.length === 0 &&
        typeof item.fileMediaId === "string" &&
        item.fileMediaId
      ) {
        // legacy single file still counts until re-saved
      } else if (pdfIds.length === 0) {
        toast.error("Add at least one ebook PDF (max 10).");
        setTab("content");
        return;
      }
    }
    if (isInterviewQuestion && !item.categoryId) {
      toast.error("Category is required.");
      setIqTab("basics");
      return;
    }
    if (isPracticeExam && !item.categoryId) {
      toast.error("Category is required.");
      setPeTab("basics");
      return;
    }
    if (isPodcast && !item.categoryId) {
      toast.error("Category is required.");
      setTab("content");
      return;
    }
    setSaving(true);
    try {
      await ensureAdminSession();
      const payload =
        type === "meetups" ? serializeMeetupPayload(item) : { ...item };
      if (isNew) {
        const created = await client.create({
          ...payload,
          slug: item.slug || undefined,
        });
        markSaved(item);
        bustCmsCache();
        toast.success(`${LABELS[type]} created.`);
        router.replace(`/admin/resources/${type}/${created.id}`);
      } else {
        const updated = await client.update(item.id as string, {
          ...payload,
          version: item.version as number,
        });
        const next = type === "meetups" ? hydrateMeetupItem(updated) : updated;
        setItem(next);
        markSaved(next);
        bustCmsCache();
        toast.success("Saved.");
      }
    } catch (err) {
      persistNow();
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  function renderSaveButton(label?: string) {
    if (!canManage) return null;
    return (
      <div className="flex flex-col items-end gap-1">
        <AdminDraftStatus dirty={dirty} draftSavedAt={draftSavedAt} />
        <Button loading={saving} onClick={handleSave}>
          {label ?? (isNew ? `Create ${LABELS[type]}` : "Save changes")}
        </Button>
      </div>
    );
  }

  if (type === "placements" || type === "meetups") {
    return (
      <p className="py-10 text-center text-sm text-slate-500">
        Redirecting to {type === "meetups" ? "meetups" : "placements"} page settings…
      </p>
    );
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
          title={
            isNew
              ? isRefBook
                ? "New Reference Book"
                : "New Ebook"
              : (item.title as string) || (isRefBook ? "Reference Book" : "Ebook")
          }
          description={
            isNew
              ? isRefBook
                ? "Cover image, category, and SEO."
                : "Cover, PDF, category, card icon, and SEO."
              : `/${item.slug}`
          }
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
                tab === t.key
                  ? "bg-primary-700 text-white"
                  : "bg-white text-slate-600 hover:bg-slate-100"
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
                    onChange={(e) =>
                      setItem((p) => ({ ...p, title: e.target.value }))
                    }
                    disabled={!canManage}
                  />
                </Field>
                <Field label="Slug" hint="Leave blank to auto-generate.">
                  <Input
                    value={(item.slug as string) ?? ""}
                    onChange={(e) =>
                      setItem((p) => ({ ...p, slug: e.target.value }))
                    }
                    disabled={!canManage}
                  />
                </Field>
                <Field label="Status">
                  <Select
                    value={(item.status as ContentStatus) ?? "DRAFT"}
                    onChange={(e) =>
                      setItem((p) => ({
                        ...p,
                        status: e.target.value as ContentStatus,
                      }))
                    }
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
                        iconKey:
                          (p.iconKey as string) ||
                          cat?.iconKey ||
                          "lucide:book-open",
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
                {!isRefBook && (
                  <Field label="Author">
                    <Input
                      value={(item.author as string) ?? ""}
                      onChange={(e) =>
                        setItem((p) => ({ ...p, author: e.target.value }))
                      }
                      disabled={!canManage}
                    />
                  </Field>
                )}
                {!isRefBook && (
                  <Field label="Format" hint="e.g. PDF, EPUB">
                    <Input
                      value={(item.format as string) ?? ""}
                      onChange={(e) =>
                        setItem((p) => ({ ...p, format: e.target.value }))
                      }
                      disabled={!canManage}
                    />
                  </Field>
                )}
                {!isRefBook && (
                  <Field label="Pages">
                    <Input
                      type="number"
                      value={item.pages == null ? "" : String(item.pages)}
                      onChange={(e) =>
                        setItem((p) => ({
                          ...p,
                          pages:
                            e.target.value === "" ? null : Number(e.target.value),
                        }))
                      }
                      disabled={!canManage}
                    />
                  </Field>
                )}
                {!isRefBook && (
                  <div className="sm:col-span-2">
                    <ToneColorPicker
                      value={(item.tone as string) ?? "blue"}
                      onChange={(tone) => setItem((p) => ({ ...p, tone }))}
                      disabled={!canManage}
                      hint="Card accent color on the public listing."
                    />
                  </div>
                )}
                {!isRefBook && (
                  <Field label="Description" className="sm:col-span-2">
                    <Textarea
                      value={(item.description as string) ?? ""}
                      onChange={(e) =>
                        setItem((p) => ({ ...p, description: e.target.value }))
                      }
                      disabled={!canManage}
                    />
                  </Field>
                )}
                {!isRefBook && (
                  <div className="sm:col-span-2">
                    <IconPickerField
                      label="Card icon"
                      hint="Shown as the badge on the ebook card. Same Iconify picker as course categories."
                      value={(item.iconKey as string) ?? "lucide:book-open"}
                      disabled={!canManage}
                      onChange={(icon) =>
                        setItem((p) => ({
                          ...p,
                          iconKey: icon || "lucide:book-open",
                        }))
                      }
                    />
                  </div>
                )}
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
                {!isRefBook && (
                  <div className="sm:col-span-2">
                    <PdfMediaListField
                      label="Ebook PDFs"
                      hint="Required. Up to 10 PDFs — emailed to the user when they request this ebook."
                      required
                      folder="resources"
                      disabled={!canManage}
                      value={
                        (Array.isArray(item.ebookPdfs)
                          ? (item.ebookPdfs as CoursePdfItem[])
                          : null) ||
                        (Array.isArray(item.ebookMediaIds)
                          ? (item.ebookMediaIds as string[]).map((id, i) => ({
                              id,
                              url:
                                i === 0 && typeof item.fileUrl === "string"
                                  ? item.fileUrl
                                  : "",
                              label: `PDF ${i + 1}`,
                            }))
                          : item.fileMediaId
                            ? [
                                {
                                  id: item.fileMediaId as string,
                                  url: (item.fileUrl as string) || "",
                                  label: "Ebook PDF",
                                },
                              ]
                            : [])
                      }
                      onChange={(next) =>
                        setItem((p) => ({
                          ...p,
                          ebookMediaIds: next.map((x) => x.id),
                          ebookPdfs: next,
                          fileMediaId: next[0]?.id ?? null,
                          fileUrl: next[0]?.url ?? null,
                        }))
                      }
                    />
                  </div>
                )}
              </div>
            </Card>
            {renderSaveButton(
              isNew
                ? isRefBook
                  ? "Create reference book"
                  : "Create ebook"
                : "Save changes"
            )}
          </div>
        ) : (
          <SeoPanel
            entityType={SEO_ENTITY_TYPE[type]}
            entityId={isNew ? null : ((item.id as string) ?? null)}
          />
        )}
      </div>
    );
  }

  if (isInterviewQuestion) {
    const saveLabel = isNew ? "Create guide" : "Save changes";
    return (
      <div>
        <PageHeader
          title={
            isNew
              ? "New Interview Question Guide"
              : (item.title as string) || "Interview Question Guide"
          }
          description={
            isNew
              ? "Basics, detail copy, Q&A, and SEO — one tab at a time."
              : `/${item.slug}`
          }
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
          {INTERVIEW_TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                setIqTab(t.key);
                if (typeof window !== "undefined")
                  window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                iqTab === t.key
                  ? "bg-primary-700 text-white"
                  : "bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {iqTab === "basics" ? (
          <div className="space-y-6">
            <Card>
              <p className="mb-4 text-sm text-slate-500">
                Card + hero basics for the public guide listing and detail hero.
              </p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Title" required className="sm:col-span-2">
                  <Input
                    value={(item.title as string) ?? ""}
                    onChange={(e) =>
                      setItem((p) => ({ ...p, title: e.target.value }))
                    }
                    disabled={!canManage}
                  />
                </Field>
                <Field label="Slug" hint="Leave blank to auto-generate.">
                  <Input
                    value={(item.slug as string) ?? ""}
                    onChange={(e) =>
                      setItem((p) => ({ ...p, slug: e.target.value }))
                    }
                    disabled={!canManage}
                  />
                </Field>
                <Field label="Status">
                  <Select
                    value={(item.status as ContentStatus) ?? "DRAFT"}
                    onChange={(e) =>
                      setItem((p) => ({
                        ...p,
                        status: e.target.value as ContentStatus,
                      }))
                    }
                    disabled={!canManage}
                  >
                    <option value="DRAFT">Draft</option>
                    <option value="PUBLISHED">Published</option>
                    <option value="ARCHIVED">Archived</option>
                  </Select>
                </Field>
                <Field
                  label="Category"
                  required
                  className="sm:col-span-2"
                  hint="Determines the sidebar filter this guide appears under."
                >
                  <Select
                    value={(item.categoryId as string) ?? ""}
                    onChange={(e) => {
                      const categoryId = e.target.value || null;
                      const cat = iqCategories.find((c) => c.id === categoryId);
                      setItem((p) => ({
                        ...p,
                        categoryId,
                        categoryLabel: cat?.label ?? null,
                        tone: (p.tone as string) || cat?.tone || "blue",
                        iconKey:
                          (p.iconKey as string) ||
                          cat?.iconKey ||
                          "lucide:layers",
                      }));
                    }}
                    disabled={!canManage}
                  >
                    <option value="">Select category…</option>
                    {iqCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </Select>
                </Field>
                {renderFieldConfigs(FIELDS["interview-questions"])}
              </div>
            </Card>
            {renderSaveButton(saveLabel)}
          </div>
        ) : null}

        {iqTab === "copy" ? (
          <div className="space-y-6">
            <InterviewContentCard
              item={item}
              canManage={canManage}
              onChange={setItem}
            />
            {renderSaveButton(saveLabel)}
          </div>
        ) : null}

        {iqTab === "qa" ? (
          <div className="space-y-6">
            <InterviewQaCard
              guideId={item.id as string | undefined}
              items={item.qaItems ?? []}
              canManage={canManage}
              onChange={(qaItems) => setItem((p) => ({ ...p, qaItems }))}
            />
          </div>
        ) : null}

        {iqTab === "seo" ? (
          <SeoPanel
            entityType="InterviewGuide"
            entityId={isNew ? null : ((item.id as string) ?? null)}
          />
        ) : null}
      </div>
    );
  }

  if (isWebinar) {
    const saveLabel = isNew ? "Create webinar" : "Save changes";
    return (
      <div>
        <PageHeader
          title={isNew ? "New Webinar" : (item.title as string) || "Webinar"}
          description={
            isNew
              ? "Basics, detail copy, and SEO — one tab at a time."
              : `/${item.slug}`
          }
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
          {WEBINAR_TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                setWebinarTab(t.key);
                if (typeof window !== "undefined")
                  window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                webinarTab === t.key
                  ? "bg-primary-700 text-white"
                  : "bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {webinarTab === "basics" ? (
          <div className="space-y-6">
            <Card>
              <p className="mb-4 text-sm text-slate-500">
                Card fields for listing pages and the detail page hero.
              </p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Title" required className="sm:col-span-2">
                  <Input
                    value={(item.title as string) ?? ""}
                    onChange={(e) =>
                      setItem((p) => ({ ...p, title: e.target.value }))
                    }
                    disabled={!canManage}
                  />
                </Field>
                <Field label="Slug" hint="Leave blank to auto-generate.">
                  <Input
                    value={(item.slug as string) ?? ""}
                    onChange={(e) =>
                      setItem((p) => ({ ...p, slug: e.target.value }))
                    }
                    disabled={!canManage}
                  />
                </Field>
                <Field label="Status">
                  <Select
                    value={(item.status as ContentStatus) ?? "DRAFT"}
                    onChange={(e) =>
                      setItem((p) => ({
                        ...p,
                        status: e.target.value as ContentStatus,
                      }))
                    }
                    disabled={!canManage}
                  >
                    <option value="DRAFT">Draft</option>
                    <option value="PUBLISHED">Published</option>
                    <option value="ARCHIVED">Archived</option>
                  </Select>
                </Field>
                {renderFieldConfigs(FIELDS.webinars)}
              </div>
            </Card>
            {renderSaveButton(saveLabel)}
          </div>
        ) : null}

        {webinarTab === "copy" ? (
          <div className="space-y-6">
            <WebinarContentCard
              item={item}
              canManage={canManage}
              onChange={setItem}
            />
            {renderSaveButton(saveLabel)}
          </div>
        ) : null}

        {webinarTab === "seo" ? (
          <SeoPanel
            entityType="Webinar"
            entityId={isNew ? null : ((item.id as string) ?? null)}
          />
        ) : null}
      </div>
    );
  }

  if (isPracticeExam) {
    const saveLabel = isNew ? "Create exam" : "Save changes";
    return (
      <div>
        <PageHeader
          title={
            isNew
              ? "New Practice Exam"
              : (item.title as string) || "Practice Exam"
          }
          description={
            isNew
              ? "Basics, detail copy, series, and SEO — one tab at a time."
              : `/${item.slug}`
          }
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
          {PRACTICE_EXAM_TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                setPeTab(t.key);
                if (typeof window !== "undefined")
                  window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                peTab === t.key
                  ? "bg-primary-700 text-white"
                  : "bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {peTab === "basics" ? (
          <div className="space-y-6">
            <Card>
              <p className="mb-4 text-sm text-slate-500">
                Card + hero basics for the public exam listing and detail hero.
              </p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Title" required className="sm:col-span-2">
                  <Input
                    value={(item.title as string) ?? ""}
                    onChange={(e) =>
                      setItem((p) => ({ ...p, title: e.target.value }))
                    }
                    disabled={!canManage}
                  />
                </Field>
                <Field label="Slug" hint="Leave blank to auto-generate.">
                  <Input
                    value={(item.slug as string) ?? ""}
                    onChange={(e) =>
                      setItem((p) => ({ ...p, slug: e.target.value }))
                    }
                    disabled={!canManage}
                  />
                </Field>
                <Field label="Status">
                  <Select
                    value={(item.status as ContentStatus) ?? "DRAFT"}
                    onChange={(e) =>
                      setItem((p) => ({
                        ...p,
                        status: e.target.value as ContentStatus,
                      }))
                    }
                    disabled={!canManage}
                  >
                    <option value="DRAFT">Draft</option>
                    <option value="PUBLISHED">Published</option>
                    <option value="ARCHIVED">Archived</option>
                  </Select>
                </Field>
                <Field
                  label="Category"
                  required
                  className="sm:col-span-2"
                  hint="Determines the sidebar filter this exam appears under."
                >
                  <Select
                    value={(item.categoryId as string) ?? ""}
                    onChange={(e) => {
                      const categoryId = e.target.value || null;
                      const cat = peCategories.find((c) => c.id === categoryId);
                      setItem((p) => ({
                        ...p,
                        categoryId,
                        categoryLabel: cat?.label ?? null,
                        tone: (p.tone as string) || cat?.tone || "blue",
                        iconKey:
                          (p.iconKey as string) || cat?.iconKey || "lucide:zap",
                      }));
                    }}
                    disabled={!canManage}
                  >
                    <option value="">Select category…</option>
                    {peCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </Select>
                </Field>
                {renderFieldConfigs(FIELDS["practice-exams"])}
              </div>
            </Card>
            {renderSaveButton(saveLabel)}
          </div>
        ) : null}

        {peTab === "copy" ? (
          <div className="space-y-6">
            <PracticeExamContentCard
              item={item}
              canManage={canManage}
              onChange={setItem}
            />
            {renderSaveButton(saveLabel)}
          </div>
        ) : null}

        {peTab === "series" ? (
          <div className="space-y-6">
            <PracticeSeriesCard
              examId={item.id as string | undefined}
              series={(item.series as AdminPracticeSeries[]) ?? []}
              defaultDuration={typeof item.durationMinutes === "number" ? item.durationMinutes : undefined}
              canManage={canManage}
              onChange={(series) => setItem((p) => ({ ...p, series }))}
            />
          </div>
        ) : null}

        {peTab === "seo" ? (
          <SeoPanel
            entityType="PracticeExam"
            entityId={isNew ? null : ((item.id as string) ?? null)}
          />
        ) : null}
      </div>
    );
  }

  if (isPodcast) {
    return (
      <div>
        <PageHeader
          title={
            isNew
              ? "New Podcast Episode"
              : (item.title as string) || "Podcast Episode"
          }
          description={
            isNew
              ? "Audio/video episode, cover, category, and SEO."
              : `/${item.slug}`
          }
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
                tab === t.key
                  ? "bg-primary-700 text-white"
                  : "bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === "content" ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <Card>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="Title" required className="sm:col-span-2">
                    <Input
                      value={(item.title as string) ?? ""}
                      onChange={(e) =>
                        setItem((p) => ({ ...p, title: e.target.value }))
                      }
                      disabled={!canManage}
                      placeholder="e.g. Modern Cloud Infrastructure in 2026"
                    />
                  </Field>

                  <Field label="Slug" hint="Leave blank to auto-generate.">
                    <Input
                      value={(item.slug as string) ?? ""}
                      onChange={(e) =>
                        setItem((p) => ({ ...p, slug: e.target.value }))
                      }
                      disabled={!canManage}
                    />
                  </Field>

                  <Field label="Category" required>
                    <Select
                      value={(item.categoryId as string) ?? ""}
                      onChange={(e) => {
                        const id = e.target.value;
                        const cat = podcastCategories.find((c) => c.id === id);
                        setItem((p) => ({
                          ...p,
                          categoryId: id || null,
                          categoryLabel: cat?.label ?? null,
                          tone: (p.tone as string) || cat?.tone || "blue",
                        }));
                      }}
                      disabled={!canManage}
                    >
                      <option value="">Select category…</option>
                      {podcastCategories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.label}
                        </option>
                      ))}
                    </Select>
                  </Field>

                  <Field label="Format / Kind" required>
                    <Select
                      value={(item.kind as string) || "audio"}
                      onChange={(e) =>
                        setItem((p) => ({
                          ...p,
                          kind: e.target.value as "audio" | "video",
                        }))
                      }
                      disabled={!canManage}
                    >
                      <option value="audio">Audio Episode (MP3)</option>
                      <option value="video">Video Episode (MP4 / YouTube)</option>
                    </Select>
                  </Field>

                  <Field label="Episode Label" hint="e.g. Ep. 01">
                    <Input
                      value={(item.episodeLabel as string) ?? ""}
                      onChange={(e) =>
                        setItem((p) => ({ ...p, episodeLabel: e.target.value }))
                      }
                      disabled={!canManage}
                      placeholder="Ep. 01"
                    />
                  </Field>

                  <Field label="Guest / Speaker Name">
                    <Input
                      value={(item.guestName as string) ?? ""}
                      onChange={(e) =>
                        setItem((p) => ({ ...p, guestName: e.target.value }))
                      }
                      disabled={!canManage}
                      placeholder="e.g. Alex Rivera, Senior Staff Engineer"
                    />
                  </Field>

                  <Field label="Duration Label" hint="e.g. 42 mins">
                    <Input
                      value={(item.durationLabel as string) ?? ""}
                      onChange={(e) =>
                        setItem((p) => ({ ...p, durationLabel: e.target.value }))
                      }
                      disabled={!canManage}
                      placeholder="42 mins"
                    />
                  </Field>

                  <div className="sm:col-span-2">
                    <AudioVideoPickerField
                      label={
                        item.kind === "video"
                          ? "Video File / Stream URL"
                          : "Audio File / Stream URL"
                      }
                      kind={item.kind === "video" ? "video" : "audio"}
                      mediaId={(item.mediaId as string) || null}
                      embedUrl={(item.embedUrl as string) || null}
                      onChange={({ mediaId, embedUrl }) =>
                        setItem((p) => ({ ...p, mediaId, embedUrl }))
                      }
                      hint="Upload to S3 with CloudFront streaming (up to 500MB) or provide an external YouTube / audio link."
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <MediaPickerField
                      label="Cover Artwork / Image"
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
                          heroMediaId: asset?.id ?? null,
                          heroImageUrl: asset?.url ?? null,
                        }))
                      }
                    />
                  </div>

                  <Field label="Description / Show Notes" className="sm:col-span-2">
                    <Textarea
                      rows={4}
                      value={
                        (item.description as string) ??
                        (item.summary as string) ??
                        ""
                      }
                      onChange={(e) =>
                        setItem((p) => ({
                          ...p,
                          description: e.target.value,
                          summary: e.target.value,
                        }))
                      }
                      disabled={!canManage}
                      placeholder="Overview of the episode topics, insights, and key takeaways..."
                    />
                  </Field>
                </div>
              </Card>

              {renderSaveButton(isNew ? "Create" : "Save changes")}
            </div>

            <div className="space-y-6">
              <Card>
                <h3 className="font-heading text-sm font-bold text-slate-900 mb-4">
                  Publishing
                </h3>
                <div className="space-y-4">
                  <Field label="Status">
                    <Select
                      value={(item.status as ContentStatus) ?? "DRAFT"}
                      onChange={(e) =>
                        setItem((p) => ({
                          ...p,
                          status: e.target.value as ContentStatus,
                        }))
                      }
                      disabled={!canManage}
                    >
                      <option value="DRAFT">Draft</option>
                      <option value="PUBLISHED">Published</option>
                      <option value="ARCHIVED">Archived</option>
                    </Select>
                  </Field>

                  <Field label="Display Order" hint="Lower numbers appear first">
                    <Input
                      type="number"
                      value={
                        typeof item.order === "number" ? item.order : 0
                      }
                      onChange={(e) =>
                        setItem((p) => ({
                          ...p,
                          order: parseInt(e.target.value, 10) || 0,
                        }))
                      }
                      disabled={!canManage}
                    />
                  </Field>

                  <Checkbox
                    label="Featured Episode"
                    checked={Boolean(item.featured)}
                    onChange={(e) =>
                      setItem((p) => ({ ...p, featured: e.target.checked }))
                    }
                    disabled={!canManage}
                  />
                </div>
              </Card>
            </div>
          </div>
        ) : null}

        {tab === "seo" ? (
          <SeoPanel
            entityType="Podcast"
            entityId={isNew ? null : ((item.id as string) ?? null)}
          />
        ) : null}
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={
          isNew
            ? `New ${LABELS[type]}`
            : (item[titleKey] as string) || LABELS[type]
        }
        description={isNew ? undefined : `/${item.slug}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={backHref}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <ArrowLeft className="size-4" strokeWidth={2} /> Back
            </Link>
            {isWebinar && !isNew && item.id && item.status !== "ARCHIVED" && canManage ? (
              <Button
                variant="danger"
                onClick={() => setShowCancelConfirm(true)}
                disabled={cancelling}
              >
                Cancel Webinar
              </Button>
            ) : null}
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
              <Field
                label={titleKey === "name" ? "Name" : "Title"}
                required
                className="sm:col-span-2"
              >
                <Input
                  value={(item[titleKey] as string) ?? ""}
                  onChange={(e) =>
                    setItem((p) => ({ ...p, [titleKey]: e.target.value }))
                  }
                  disabled={!canManage}
                />
              </Field>
              <Field label="Slug" hint="Leave blank to auto-generate.">
                <Input
                  value={(item.slug as string) ?? ""}
                  onChange={(e) =>
                    setItem((p) => ({ ...p, slug: e.target.value }))
                  }
                  disabled={!canManage}
                />
              </Field>
              <Field label="Status">
                <Select
                  value={(item.status as ContentStatus) ?? "DRAFT"}
                  onChange={(e) =>
                    setItem((p) => ({
                      ...p,
                      status: e.target.value as ContentStatus,
                    }))
                  }
                  disabled={!canManage}
                >
                  <option value="DRAFT">Draft</option>
                  <option value="PUBLISHED">Published</option>
                  <option value="ARCHIVED">Archived / Cancelled</option>
                </Select>
              </Field>

              {renderFieldConfigs(FIELDS[type])}
            </div>
          </Card>

          {renderSaveButton(isNew ? "Create" : "Save changes")}
        </div>

        <div className="space-y-6">
          <SeoPanel
            entityType={SEO_ENTITY_TYPE[type]}
            entityId={isNew ? null : ((item.id as string) ?? null)}
          />
        </div>
      </div>

      {showCancelConfirm ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="font-heading text-lg font-bold text-slate-900">
              Cancel Webinar?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Are you sure you want to cancel this webinar? An automatic email notification will be immediately sent to all registered participants informing them that the webinar is cancelled due to unforeseen circumstances and will be rescheduled.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <Button
                variant="secondary"
                onClick={() => setShowCancelConfirm(false)}
                disabled={cancelling}
              >
                Never mind
              </Button>
              <Button
                variant="danger"
                loading={cancelling}
                onClick={handleCancelWebinar}
              >
                Confirm & Cancel Webinar
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** Introduction / Description / FAQ section headings shown on the interview guide detail page. */
function InterviewContentCard({
  item,
  canManage,
  onChange,
}: {
  item: Partial<AdminResourceItem>;
  canManage: boolean;
  onChange: React.Dispatch<React.SetStateAction<Partial<AdminResourceItem>>>;
}) {
  const intro = asObj(item.introductionJson);
  const long = asObj(item.longDescriptionJson);
  const introHtml =
    typeof intro.html === "string" && intro.html.trim()
      ? intro.html
      : paragraphsToHtml(
          Array.isArray(intro.paragraphs) ? (intro.paragraphs as string[]) : [],
        );

  function patchIntro(patch: Record<string, unknown>) {
    onChange((p) => ({
      ...p,
      introductionJson: { ...asObj(p.introductionJson), ...patch },
    }));
  }
  function patchLong(patch: Record<string, unknown>) {
    onChange((p) => ({
      ...p,
      longDescriptionJson: { ...asObj(p.longDescriptionJson), ...patch },
    }));
  }

  return (
    <Card>
      <h3 className="mb-1 font-heading text-base font-bold text-slate-900">
        Detail page copy
      </h3>
      <p className="mb-4 text-sm text-slate-500">
        Introduction, long description, and Beginner / Advanced section headings
        on the public guide page. Use the{" "}
        <span className="font-semibold text-slate-700">Tag</span> toolbar button
        to mark text in theme blue + bold.
      </p>
      <div className="space-y-6">
        <div>
          <p className="mb-3 text-xs font-semibold tracking-wide text-slate-500 uppercase">
            Introduction
          </p>
          <div className="grid grid-cols-1 gap-3">
            <Field label="Heading">
              <Input
                value={strOf(intro, "heading")}
                disabled={!canManage}
                onChange={(e) => patchIntro({ heading: e.target.value })}
              />
            </Field>
            <Field
              label="Body"
              hint="Same editor as blog Article body — headings, lists, links, images, and brand Tag."
            >
              {canManage ? (
                <RichTextEditor
                  value={introHtml}
                  onChange={(html) =>
                    patchIntro({ html, paragraphs: undefined })
                  }
                  placeholder="Write the introduction…"
                  mediaFolder="resources"
                />
              ) : (
                <CmsRichHtml
                  html={introHtml || "<p>—</p>"}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-600"
                />
              )}
            </Field>
          </div>
        </div>

        <div>
          <p className="mb-3 text-xs font-semibold tracking-wide text-slate-500 uppercase">
            Description (below Q&amp;A)
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Heading">
              <Input
                value={strOf(long, "heading")}
                disabled={!canManage}
                onChange={(e) => patchLong({ heading: e.target.value })}
              />
            </Field>
            <Field label="Subheading">
              <Input
                value={strOf(long, "subheading")}
                disabled={!canManage}
                onChange={(e) => patchLong({ subheading: e.target.value })}
              />
            </Field>
            <Field
              label="Preview text"
              className="sm:col-span-2"
              hint="Always visible on the public page."
            >
              {canManage ? (
                <RichTextEditor
                  value={strOf(long, "preview")}
                  onChange={(html) => patchLong({ preview: html })}
                  placeholder="Write the preview description…"
                  mediaFolder="resources"
                />
              ) : (
                <CmsRichHtml
                  html={strOf(long, "preview") || "<p>—</p>"}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-600"
                />
              )}
            </Field>
            <Field
              label="More text"
              className="sm:col-span-2"
              hint='Revealed behind a "Read more" toggle.'
            >
              {canManage ? (
                <RichTextEditor
                  value={strOf(long, "more")}
                  onChange={(html) => patchLong({ more: html })}
                  placeholder="Write the expanded description…"
                  mediaFolder="resources"
                />
              ) : (
                <CmsRichHtml
                  html={strOf(long, "more") || "<p>—</p>"}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-600"
                />
              )}
            </Field>
          </div>
        </div>

        <div>
          <p className="mb-3 text-xs font-semibold tracking-wide text-slate-500 uppercase">
            Q&amp;A section labels
          </p>
          <p className="mb-3 text-sm text-slate-500">
            Tab labels and the heading shown under the Beginner / Advanced
            switcher on the public page.
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Field label="Beginner heading" hint="e.g. Beginner">
              <Input
                value={strOf(intro, "beginnerHeading") || "Beginner"}
                disabled={!canManage}
                onChange={(e) =>
                  patchIntro({ beginnerHeading: e.target.value })
                }
              />
            </Field>
            <Field label="Advanced heading" hint="e.g. Advanced">
              <Input
                value={strOf(intro, "advancedHeading") || "Advanced"}
                disabled={!canManage}
                onChange={(e) =>
                  patchIntro({ advancedHeading: e.target.value })
                }
              />
            </Field>
            <Field
              label="View-more link text"
              hint="Opens the login modal on the public page."
            >
              <Input
                value={strOf(intro, "viewMoreLabel") || "View all questions"}
                disabled={!canManage}
                onChange={(e) => patchIntro({ viewMoreLabel: e.target.value })}
              />
            </Field>
          </div>
        </div>
      </div>
    </Card>
  );
}

/** Overview / exam format / FAQ copy shown on the public practice exam detail page. */
function PracticeExamContentCard({
  item,
  canManage,
  onChange,
}: {
  item: Partial<AdminResourceItem>;
  canManage: boolean;
  onChange: React.Dispatch<React.SetStateAction<Partial<AdminResourceItem>>>;
}) {
  const overview = asObj(item.overviewJson);
  const overviewParagraphsText = Array.isArray(overview.paragraphs)
    ? (overview.paragraphs as string[]).join("\n\n")
    : "";
  const format = asObj(item.formatJson);
  const formatHtml =
    typeof format.html === "string" && format.html
      ? (format.html as string)
      : [
          typeof format.heading === "string" && format.heading
            ? `<h2>${format.heading}</h2>`
            : "",
          typeof format.intro === "string" && format.intro
            ? /<\/?[a-z][\s\S]*>/i.test(format.intro)
              ? format.intro
              : `<p>${format.intro}</p>`
            : "",
          typeof format.breakdownHeading === "string" && format.breakdownHeading
            ? `<h3>${format.breakdownHeading}</h3>`
            : "",
          typeof format.breakdownIntroHtml === "string" &&
          format.breakdownIntroHtml
            ? format.breakdownIntroHtml
            : Array.isArray(format.breakdownIntro)
              ? (format.breakdownIntro as string[])
                  .map((p) => `<p>${p}</p>`)
                  .join("")
              : typeof format.breakdownIntro === "string"
                ? format.breakdownIntro
                : "",
          Array.isArray(format.rows) && format.rows.length
            ? `<table><thead><tr><th>Exam Section</th><th>Percentage of the Exam</th></tr></thead><tbody>${(
                format.rows as { section?: string; percentage?: string }[]
              )
                .map(
                  (r) =>
                    `<tr><td>${typeof r.section === "string" ? r.section : ""}</td><td>${typeof r.percentage === "string" ? r.percentage : ""}</td></tr>`,
                )
                .join("")}</tbody></table>`
            : "",
        ]
          .filter(Boolean)
          .join("");
  const faqs = asArr(item.faqsJson);

  function patchOverview(patch: Record<string, unknown>) {
    onChange((p) => ({
      ...p,
      overviewJson: { ...asObj(p.overviewJson), ...patch },
    }));
  }

  return (
    <div className="space-y-6">
      <Card>
        <h3 className="mb-1 font-heading text-base font-bold text-slate-900">
          Overview
        </h3>
        <p className="mb-4 text-sm text-slate-500">
          The &quot;Overview on … Practice Test&quot; section on the detail
          page. Separate paragraphs with a blank line.
        </p>
        <div className="grid grid-cols-1 gap-3">
          <Field label="Heading">
            <Input
              value={strOf(overview, "heading")}
              disabled={!canManage}
              onChange={(e) => patchOverview({ heading: e.target.value })}
            />
          </Field>
          <Field
            label="Paragraphs"
            hint="One paragraph per blank-line-separated block."
          >
            <Textarea
              rows={8}
              value={overviewParagraphsText}
              disabled={!canManage}
              onChange={(e) =>
                patchOverview({
                  paragraphs: e.target.value
                    .split(/\n\s*\n/)
                    .map((p) => p.trim())
                    .filter(Boolean),
                })
              }
            />
          </Field>
        </div>
      </Card>

      <Card>
        <h3 className="mb-1 font-heading text-base font-bold text-slate-900">
          Exam format
        </h3>
        <p className="mb-4 text-sm text-slate-500">
          Full section content for the public detail page — same TipTap editor
          as blog Article body (headings, lists, links, images, tables, brand
          Tag).
        </p>
        {canManage ? (
          <RichTextEditor
            value={formatHtml}
            onChange={(html) =>
              onChange((p) => ({ ...p, formatJson: { html } }))
            }
            placeholder="Write the exam format section…"
            mediaFolder="resources"
          />
        ) : (
          <CmsRichHtml
            html={formatHtml || "<p>—</p>"}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-600"
          />
        )}
      </Card>

      <Card>
        <div className="mb-1 flex items-center justify-between">
          <h3 className="font-heading text-base font-bold text-slate-900">
            FAQs
          </h3>
          {canManage ? (
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                onChange((p) => ({
                  ...p,
                  faqsJson: [
                    ...asArr(p.faqsJson),
                    { id: `faq-${Date.now()}`, question: "", answer: "" },
                  ],
                }))
              }
            >
              <Plus className="size-3.5" /> Add FAQ
            </Button>
          ) : null}
        </div>
        <p className="mb-4 text-sm text-slate-500">
          Frequently asked questions shown near the bottom of the detail page.
        </p>
        <div className="space-y-3">
          {faqs.map((faq, index) => (
            <div
              key={String(faq.id ?? index)}
              className="rounded-xl border border-slate-200 p-3"
            >
              <div className="mb-2 flex items-start gap-2">
                <Input
                  className="flex-1"
                  placeholder="Question"
                  value={strOf(faq, "question")}
                  disabled={!canManage}
                  onChange={(e) => {
                    const next = [...faqs];
                    next[index] = { ...faq, question: e.target.value };
                    onChange((p) => ({ ...p, faqsJson: next }));
                  }}
                />
                {canManage ? (
                  <button
                    type="button"
                    aria-label="Remove"
                    className="shrink-0 cursor-pointer rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    onClick={() =>
                      onChange((p) => ({
                        ...p,
                        faqsJson: faqs.filter((_, i) => i !== index),
                      }))
                    }
                  >
                    <Trash2 className="size-4" />
                  </button>
                ) : null}
              </div>
              <Textarea
                placeholder="Answer"
                value={strOf(faq, "answer")}
                disabled={!canManage}
                onChange={(e) => {
                  const next = [...faqs];
                  next[index] = { ...faq, answer: e.target.value };
                  onChange((p) => ({ ...p, faqsJson: next }));
                }}
              />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

/** Facilitator bio, audience, agenda, and outline shown on a webinar's detail page. */
function WebinarContentCard({
  item,
  canManage,
  onChange,
}: {
  item: Partial<AdminResourceItem>;
  canManage: boolean;
  onChange: React.Dispatch<React.SetStateAction<Partial<AdminResourceItem>>>;
}) {
  const facilitator = asObj(item.facilitatorJson);
  const descriptionJson = asObj(item.descriptionJson);
  const whoShouldAttend = asObj(item.whoShouldAttendJson);
  const whoItemsText = Array.isArray(whoShouldAttend.items)
    ? (whoShouldAttend.items as string[]).join("\n")
    : "";
  const whatYouGetText = Array.isArray(item.whatYouGetJson)
    ? (item.whatYouGetJson as string[]).join("\n")
    : "";
  const whyJoin = asArr(item.whyJoinJson);
  const agenda = asArr(item.agendaJson);
  const outline = asArr(item.programOutlineJson);
  const SECTION_META: { key: string; label: string; hint: string }[] = [
    { key: "agenda", label: "Agenda", hint: "Session flow timeline" },
    { key: "whyJoin", label: "Why join", hint: "Benefit badges grid" },
    {
      key: "details",
      label: "Details body",
      hint: "Heading, article, facilitator, who/what",
    },
    { key: "outline", label: "Program outline", hint: "Accordion sections" },
  ];
  const defaultOrder = SECTION_META.map((s) => s.key);
  const rawOrder = Array.isArray(descriptionJson.sectionOrder)
    ? (descriptionJson.sectionOrder as string[]).filter((k) =>
        defaultOrder.includes(k),
      )
    : [];
  const sectionOrder = [
    ...rawOrder,
    ...defaultOrder.filter((k) => !rawOrder.includes(k)),
  ];

  function patchFacilitator(patch: Record<string, unknown>) {
    onChange((p) => ({
      ...p,
      facilitatorJson: { ...asObj(p.facilitatorJson), ...patch },
    }));
  }
  function patchDescriptionJson(patch: Record<string, unknown>) {
    onChange((p) => ({
      ...p,
      descriptionJson: { ...asObj(p.descriptionJson), ...patch },
    }));
  }
  function patchWhoShouldAttend(patch: Record<string, unknown>) {
    onChange((p) => ({
      ...p,
      whoShouldAttendJson: { ...asObj(p.whoShouldAttendJson), ...patch },
    }));
  }
  function moveSection(index: number, direction: -1 | 1) {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= sectionOrder.length) return;
    const next = [...sectionOrder];
    const [row] = next.splice(index, 1);
    next.splice(nextIndex, 0, row);
    patchDescriptionJson({ sectionOrder: next });
  }

  return (
    <Card>
      <h3 className="mb-1 font-heading text-base font-bold text-slate-900">
        Detail page copy
      </h3>
      <p className="mb-4 text-sm text-slate-500">
        Body heading, optional rich article, facilitator bio, audience, agenda,
        and outline for this webinar&apos;s detail page.
      </p>
      <div className="space-y-6">
        <div>
          <p className="mb-3 text-xs font-semibold tracking-wide text-slate-500 uppercase">
            Section order
          </p>
          <p className="mb-3 text-sm text-slate-500">
            Controls how Agenda, Why join, Details body, and Program outline
            appear on the public detail page. Default is Agenda → Why join →
            Details → Outline.
          </p>
          <div className="space-y-2">
            {sectionOrder.map((key, index) => {
              const meta = SECTION_META.find((s) => s.key === key)!;
              return (
                <div
                  key={key}
                  className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5"
                >
                  <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-white text-xs font-bold text-primary-700 shadow-sm">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900">
                      {meta.label}
                    </p>
                    <p className="text-xs text-slate-500">{meta.hint}</p>
                  </div>
                  {canManage ? (
                    <div className="flex shrink-0 gap-1">
                      <button
                        type="button"
                        aria-label={`Move ${meta.label} up`}
                        disabled={index === 0}
                        onClick={() => moveSection(index, -1)}
                        className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <ChevronUp className="size-4" strokeWidth={2.25} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${meta.label} down`}
                        disabled={index === sectionOrder.length - 1}
                        onClick={() => moveSection(index, 1)}
                        className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <ChevronDown className="size-4" strokeWidth={2.25} />
                      </button>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <p className="mb-3 text-xs font-semibold tracking-wide text-slate-500 uppercase">
            Body section
          </p>
          <div className="grid grid-cols-1 gap-3">
            <Field
              label="Body heading"
              hint="Shown above About the Facilitator. Leave blank to reuse the hero headline."
            >
              <Input
                value={strOf(descriptionJson, "heading")}
                disabled={!canManage}
                onChange={(e) =>
                  patchDescriptionJson({ heading: e.target.value })
                }
                placeholder="e.g. Build a Cloud Career Path That Hiring Managers Actually Notice"
              />
            </Field>
            <Field
              label="Extra article body"
              hint="Optional TipTap content (same toolbar as blog articles) rendered under the body heading."
            >
              <RichTextEditor
                value={strOf(descriptionJson, "html")}
                onChange={(html) => patchDescriptionJson({ html })}
              />
            </Field>
          </div>
        </div>

        <div>
          <p className="mb-3 text-xs font-semibold tracking-wide text-slate-500 uppercase">
            Facilitator
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field
              label="Name"
              hint="Defaults to speaker name above if left blank."
            >
              <Input
                value={strOf(facilitator, "name")}
                disabled={!canManage}
                onChange={(e) => patchFacilitator({ name: e.target.value })}
              />
            </Field>
            <Field label="Credentials" hint="e.g. MBA, PMP, CSM">
              <Input
                value={strOf(facilitator, "credentials")}
                disabled={!canManage}
                onChange={(e) =>
                  patchFacilitator({ credentials: e.target.value })
                }
              />
            </Field>
            <Field label="Bio" className="sm:col-span-2">
              <RichTextEditor
                value={strOf(facilitator, "bio")}
                onChange={(html) => patchFacilitator({ bio: html })}
              />
            </Field>
          </div>
        </div>

        <div>
          <p className="mb-3 text-xs font-semibold tracking-wide text-slate-500 uppercase">
            Who should attend
          </p>
          <div className="grid grid-cols-1 gap-3">
            <Field label="Intro line">
              <Textarea
                value={strOf(whoShouldAttend, "intro")}
                disabled={!canManage}
                onChange={(e) =>
                  patchWhoShouldAttend({ intro: e.target.value })
                }
              />
            </Field>
            <Field label="Bullet points (one per line)">
              <Textarea
                rows={4}
                value={whoItemsText}
                disabled={!canManage}
                onChange={(e) =>
                  patchWhoShouldAttend({ items: jsonFromLines(e.target.value) })
                }
              />
            </Field>
          </div>
        </div>

        <Field label="What you'll get (one per line)">
          <Textarea
            rows={4}
            value={whatYouGetText}
            disabled={!canManage}
            onChange={(e) =>
              onChange((p) => ({
                ...p,
                whatYouGetJson: jsonFromLines(e.target.value),
              }))
            }
          />
        </Field>

        <div>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Why join (badges)
            </p>
            {canManage ? (
              <Button
                type="button"
                variant="secondary"
                onClick={() =>
                  onChange((p) => ({
                    ...p,
                    whyJoinJson: [
                      ...asArr(p.whyJoinJson),
                      {
                        id: `why-${Date.now()}`,
                        label: "",
                        icon: "lucide:sparkles",
                      },
                    ],
                  }))
                }
              >
                <Plus className="size-3.5" /> Add badge
              </Button>
            ) : null}
          </div>
          <div className="space-y-3">
            {whyJoin.map((wj, index) => (
              <div
                key={String(wj.id ?? index)}
                className="flex items-center gap-2 rounded-xl border border-slate-200 p-3"
              >
                <Input
                  className="flex-1"
                  placeholder="Label, e.g. Real-World Case Studies"
                  value={strOf(wj, "label")}
                  disabled={!canManage}
                  onChange={(e) => {
                    const next = [...whyJoin];
                    next[index] = { ...wj, label: e.target.value };
                    onChange((p) => ({ ...p, whyJoinJson: next }));
                  }}
                />
                <IconPickerField
                  value={strOf(wj, "icon") || "lucide:sparkles"}
                  disabled={!canManage}
                  friendlyLabel
                  onChange={(icon) => {
                    const next = [...whyJoin];
                    next[index] = { ...wj, icon: icon || "lucide:sparkles" };
                    onChange((p) => ({ ...p, whyJoinJson: next }));
                  }}
                />
                {canManage ? (
                  <button
                    type="button"
                    aria-label="Remove"
                    className="shrink-0 cursor-pointer rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    onClick={() =>
                      onChange((p) => ({
                        ...p,
                        whyJoinJson: whyJoin.filter((_, i) => i !== index),
                      }))
                    }
                  >
                    <Trash2 className="size-4" />
                  </button>
                ) : null}
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Agenda
            </p>
            {canManage ? (
              <Button
                type="button"
                variant="secondary"
                onClick={() =>
                  onChange((p) => ({
                    ...p,
                    agendaJson: [
                      ...asArr(p.agendaJson),
                      { time: "", title: "" },
                    ],
                  }))
                }
              >
                <Plus className="size-3.5" /> Add row
              </Button>
            ) : null}
          </div>
          <div className="space-y-3">
            {agenda.map((row, index) => (
              <div
                key={index}
                className="flex items-center gap-2 rounded-xl border border-slate-200 p-3"
              >
                <Input
                  className="w-40 shrink-0"
                  placeholder="0–10 min"
                  value={strOf(row, "time")}
                  disabled={!canManage}
                  onChange={(e) => {
                    const next = [...agenda];
                    next[index] = { ...row, time: e.target.value };
                    onChange((p) => ({ ...p, agendaJson: next }));
                  }}
                />
                <Input
                  className="flex-1"
                  placeholder="Session title"
                  value={strOf(row, "title")}
                  disabled={!canManage}
                  onChange={(e) => {
                    const next = [...agenda];
                    next[index] = { ...row, title: e.target.value };
                    onChange((p) => ({ ...p, agendaJson: next }));
                  }}
                />
                {canManage ? (
                  <button
                    type="button"
                    aria-label="Remove"
                    className="shrink-0 cursor-pointer rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    onClick={() =>
                      onChange((p) => ({
                        ...p,
                        agendaJson: agenda.filter((_, i) => i !== index),
                      }))
                    }
                  >
                    <Trash2 className="size-4" />
                  </button>
                ) : null}
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Program outline
            </p>
            {canManage ? (
              <Button
                type="button"
                variant="secondary"
                onClick={() =>
                  onChange((p) => ({
                    ...p,
                    programOutlineJson: [
                      ...asArr(p.programOutlineJson),
                      { id: `outline-${Date.now()}`, title: "", content: "" },
                    ],
                  }))
                }
              >
                <Plus className="size-3.5" /> Add section
              </Button>
            ) : null}
          </div>
          <div className="space-y-3">
            {outline.map((row, index) => (
              <div
                key={String(row.id ?? index)}
                className="rounded-xl border border-slate-200 p-3"
              >
                <div className="mb-2 flex items-center gap-2">
                  <Input
                    className="flex-1"
                    placeholder="Section title"
                    value={strOf(row, "title")}
                    disabled={!canManage}
                    onChange={(e) => {
                      const next = [...outline];
                      next[index] = { ...row, title: e.target.value };
                      onChange((p) => ({ ...p, programOutlineJson: next }));
                    }}
                  />
                  {canManage ? (
                    <button
                      type="button"
                      aria-label="Remove"
                      className="shrink-0 cursor-pointer rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      onClick={() =>
                        onChange((p) => ({
                          ...p,
                          programOutlineJson: outline.filter(
                            (_, i) => i !== index,
                          ),
                        }))
                      }
                    >
                      <Trash2 className="size-4" />
                    </button>
                  ) : null}
                </div>
                <Textarea
                  placeholder="Section content"
                  value={strOf(row, "content")}
                  disabled={!canManage}
                  onChange={(e) => {
                    const next = [...outline];
                    next[index] = { ...row, content: e.target.value };
                    onChange((p) => ({ ...p, programOutlineJson: next }));
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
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
        <p className="text-sm text-slate-500">
          Save this guide first to add questions.
        </p>
      </Card>
    );
  }
  const gid: string = guideId;

  async function addItem() {
    setBusy(true);
    try {
      const qa = await adminResourceNested.addInterviewQa(gid, {
        question: "",
        answer: "",
        level: "beginner",
        order: items.length,
      });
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
        <h3 className="font-heading text-base font-bold text-slate-900">
          Q&amp;A items
        </h3>
        {canManage ? (
          <Button
            type="button"
            variant="secondary"
            loading={busy}
            onClick={addItem}
          >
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
                  onChange={(e) =>
                    onChange(
                      items.map((i) =>
                        i.id === qa.id ? { ...i, question: e.target.value } : i,
                      ),
                    )
                  }
                />
              </Field>
              <Field
                label="Answer"
                className="sm:col-span-2"
                hint="Same TipTap editor as Article body — use Tag for theme blue + bold."
              >
                {canManage ? (
                  <RichTextEditor
                    value={
                      looksLikeHtml(qa.answer || "")
                        ? qa.answer
                        : qa.answer?.trim()
                          ? `<p>${qa.answer.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p>`
                          : ""
                    }
                    onChange={(html) =>
                      onChange(
                        items.map((i) =>
                          i.id === qa.id ? { ...i, answer: html } : i,
                        ),
                      )
                    }
                    placeholder="Write the answer…"
                    mediaFolder="resources"
                  />
                ) : (
                  <CmsRichHtml
                    html={qa.answer || "<p>—</p>"}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-600"
                  />
                )}
              </Field>
              <Field label="Level">
                <Select
                  value={qa.level}
                  disabled={!canManage}
                  onChange={(e) =>
                    onChange(
                      items.map((i) =>
                        i.id === qa.id
                          ? {
                              ...i,
                              level: e.target
                                .value as AdminInterviewQaItem["level"],
                            }
                          : i,
                      ),
                    )
                  }
                >
                  <option value="beginner">Beginner</option>
                  <option value="advanced">Advanced</option>
                </Select>
              </Field>
            </div>
            {canManage ? (
              <div className="mt-3 flex gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  loading={busy}
                  onClick={() => saveItem(qa)}
                >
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

/** Practice series list — each series is a full mock test (title, rating, enrolled label, duration, language) with its own question bank. */
function PracticeSeriesCard({
  examId,
  series,
  defaultDuration,
  canManage,
  onChange,
}: {
  examId?: string;
  series: AdminPracticeSeries[];
  defaultDuration?: number;
  canManage: boolean;
  onChange: (series: AdminPracticeSeries[]) => void;
}) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  if (!examId) {
    return (
      <Card>
        <p className="text-sm text-slate-500">
          Save this exam first to add series.
        </p>
      </Card>
    );
  }
  const eid: string = examId;

  async function addSeries() {
    setBusy(true);
    try {
      const created = await adminResourceNested.addPracticeSeries(eid, {
        title: "New series",
        order: series.length,
      });
      onChange([...series, { ...created, questions: [] }]);
      setOpenId(created.id);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function saveSeries(s: AdminPracticeSeries) {
    setBusy(true);
    try {
      const updated = await adminResourceNested.updatePracticeSeries(
        eid,
        s.id,
        {
          title: s.title,
          rating: s.rating,
          enrolledLabel: s.enrolledLabel,
          durationMins: s.durationMins,
          language: s.language,
          order: s.order,
        },
      );
      onChange(
        series.map((row) => (row.id === s.id ? { ...row, ...updated } : row)),
      );
      toast.success("Series saved.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function removeSeries(seriesId: string) {
    if (
      !confirm(
        "Delete this series and all its questions? This cannot be undone.",
      )
    )
      return;
    setBusy(true);
    try {
      await adminResourceNested.removePracticeSeries(eid, seriesId);
      onChange(series.filter((row) => row.id !== seriesId));
      if (openId === seriesId) setOpenId(null);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-heading text-base font-bold text-slate-900">
            Practice series
          </h3>
          <p className="text-sm text-slate-500">
            Each series is a full mock test — the runner shown at
            /resources/practice-exams/{"{slug}"}.
          </p>
        </div>
        {canManage ? (
          <Button
            type="button"
            variant="secondary"
            loading={busy}
            onClick={addSeries}
          >
            <Plus className="size-3.5" /> Add series
          </Button>
        ) : null}
      </div>
      {series.length === 0 ? (
        <p className="text-sm text-slate-500">No series yet.</p>
      ) : null}
      <div className="space-y-3">
        {series.map((s) => {
          const isOpen = openId === s.id;
          return (
            <div key={s.id} className="rounded-xl border border-slate-200">
              <button
                type="button"
                className="flex w-full cursor-pointer items-center justify-between gap-2 px-4 py-3 text-left"
                onClick={() => setOpenId(isOpen ? null : s.id)}
              >
                <span className="text-sm font-semibold text-slate-800">
                  {s.title || "Untitled series"}
                  <span className="ml-2 text-xs font-normal text-slate-400">
                    {s.questions?.length ?? 0} questions
                  </span>
                </span>
                <span className="shrink-0 text-xs font-semibold text-primary-700">
                  {isOpen ? "Collapse" : "Expand"}
                </span>
              </button>
              {isOpen ? (
                <div className="space-y-4 border-t border-slate-200 p-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Field label="Title" className="sm:col-span-2">
                      <Input
                        value={s.title ?? ""}
                        disabled={!canManage}
                        onChange={(e) =>
                          onChange(
                            series.map((row) =>
                              row.id === s.id
                                ? { ...row, title: e.target.value }
                                : row,
                            ),
                          )
                        }
                      />
                    </Field>
                    <Field label="Rating" hint="e.g. 5">
                      <Input
                        type="number"
                        step="0.1"
                        value={s.rating == null ? "" : String(s.rating)}
                        disabled={!canManage}
                        onChange={(e) =>
                          onChange(
                            series.map((row) =>
                              row.id === s.id
                                ? {
                                    ...row,
                                    rating:
                                      e.target.value === ""
                                        ? null
                                        : Number(e.target.value),
                                  }
                                : row,
                            ),
                          )
                        }
                      />
                    </Field>
                    <Field label="Enrolled label" hint="e.g. 51k+ Enrolled">
                      <Input
                        value={s.enrolledLabel ?? ""}
                        disabled={!canManage}
                        onChange={(e) =>
                          onChange(
                            series.map((row) =>
                              row.id === s.id
                                ? { ...row, enrolledLabel: e.target.value }
                                : row,
                            ),
                          )
                        }
                      />
                    </Field>
                    <Field
                      label="Duration (minutes)"
                      hint={
                        defaultDuration
                          ? `Leave blank to inherit exam duration (${defaultDuration} mins), or set a custom duration for this series.`
                          : "Applied to this test series."
                      }
                    >
                      <Input
                        type="number"
                        placeholder={
                          defaultDuration
                            ? `Inherit: ${defaultDuration} mins`
                            : "e.g. 60"
                        }
                        value={
                          s.durationMins == null ? "" : String(s.durationMins)
                        }
                        disabled={!canManage}
                        onChange={(e) =>
                          onChange(
                            series.map((row) =>
                              row.id === s.id
                                ? {
                                    ...row,
                                    durationMins:
                                      e.target.value === ""
                                        ? null
                                        : Number(e.target.value),
                                  }
                                : row,
                            ),
                          )
                        }
                      />
                    </Field>
                    <Field label="Language" hint="e.g. English">
                      <Input
                        value={s.language ?? ""}
                        disabled={!canManage}
                        onChange={(e) =>
                          onChange(
                            series.map((row) =>
                              row.id === s.id
                                ? { ...row, language: e.target.value }
                                : row,
                            ),
                          )
                        }
                      />
                    </Field>
                  </div>
                  {canManage ? (
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="secondary"
                        loading={busy}
                        onClick={() => saveSeries(s)}
                      >
                        Save series
                      </Button>
                      <button
                        type="button"
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                        onClick={() => removeSeries(s.id)}
                      >
                        <Trash2 className="size-4" /> Delete series
                      </button>
                    </div>
                  ) : null}

                  <PracticeQuestionsEditor
                    examId={eid}
                    seriesId={s.id}
                    questions={s.questions ?? []}
                    canManage={canManage}
                    onChange={(questions) =>
                      onChange(
                        series.map((row) =>
                          row.id === s.id ? { ...row, questions } : row,
                        ),
                      )
                    }
                  />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

const DEFAULT_OPTION_IDS = ["a", "b", "c", "d"];

/** Question bank editor for a single practice series — prompt, 4 options, correct answer, explanation. */
function PracticeQuestionsEditor({
  examId,
  seriesId,
  questions,
  canManage,
  onChange,
}: {
  examId: string;
  seriesId: string;
  questions: AdminPracticeQuestion[];
  canManage: boolean;
  onChange: (questions: AdminPracticeQuestion[]) => void;
}) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  async function addQuestion() {
    setBusy(true);
    try {
      const created = await adminResourceNested.addPracticeQuestion(
        examId,
        seriesId,
        {
          prompt: "",
          optionsJson: DEFAULT_OPTION_IDS.map((id) => ({ id, label: "" })),
          correctOptionId: "a",
          explanation: "",
          order: questions.length,
        },
      );
      onChange([...questions, created]);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function saveQuestion(q: AdminPracticeQuestion) {
    setBusy(true);
    try {
      const updated = await adminResourceNested.updatePracticeQuestion(
        examId,
        seriesId,
        q.id,
        {
          prompt: q.prompt,
          optionsJson: q.optionsJson,
          correctOptionId: q.correctOptionId,
          explanation: q.explanation,
          order: q.order,
        },
      );
      onChange(questions.map((row) => (row.id === q.id ? updated : row)));
      toast.success("Question saved.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function removeQuestion(questionId: string) {
    if (!confirm("Delete this question?")) return;
    setBusy(true);
    try {
      await adminResourceNested.removePracticeQuestion(
        examId,
        seriesId,
        questionId,
      );
      onChange(questions.filter((row) => row.id !== questionId));
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
          Questions
        </p>
        {canManage ? (
          <Button
            type="button"
            variant="secondary"
            loading={busy}
            onClick={addQuestion}
          >
            <Plus className="size-3.5" /> Add question
          </Button>
        ) : null}
      </div>
      {questions.length === 0 ? (
        <p className="text-sm text-slate-500">No questions yet.</p>
      ) : null}
      <div className="space-y-3">
        {questions.map((q) => {
          const options =
            Array.isArray(q.optionsJson) && q.optionsJson.length > 0
              ? q.optionsJson
              : DEFAULT_OPTION_IDS.map((id) => ({ id, label: "" }));
          return (
            <div key={q.id} className="rounded-xl border border-slate-200 p-3">
              <div className="grid grid-cols-1 gap-3">
                <Field label="Prompt">
                  <Textarea
                    value={q.prompt ?? ""}
                    disabled={!canManage}
                    onChange={(e) =>
                      onChange(
                        questions.map((row) =>
                          row.id === q.id
                            ? { ...row, prompt: e.target.value }
                            : row,
                        ),
                      )
                    }
                  />
                </Field>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {options.map((opt, optIndex) => (
                    <div
                      key={opt.id ?? optIndex}
                      className="flex items-center gap-2"
                    >
                      <input
                        type="radio"
                        className="shrink-0 accent-primary-700"
                        checked={q.correctOptionId === opt.id}
                        disabled={!canManage}
                        onChange={() =>
                          onChange(
                            questions.map((row) =>
                              row.id === q.id
                                ? { ...row, correctOptionId: opt.id }
                                : row,
                            ),
                          )
                        }
                        aria-label={`Mark option ${opt.id} correct`}
                      />
                      <Input
                        className="flex-1"
                        placeholder={`Option ${(opt.id ?? "").toUpperCase()}`}
                        value={opt.label ?? ""}
                        disabled={!canManage}
                        onChange={(e) => {
                          const nextOptions = options.map((o, i) =>
                            i === optIndex
                              ? { ...o, label: e.target.value }
                              : o,
                          );
                          onChange(
                            questions.map((row) =>
                              row.id === q.id
                                ? { ...row, optionsJson: nextOptions }
                                : row,
                            ),
                          );
                        }}
                      />
                    </div>
                  ))}
                </div>
                <Field
                  label="Explanation"
                  hint="Shown after the question is answered."
                >
                  <Textarea
                    value={q.explanation ?? ""}
                    disabled={!canManage}
                    onChange={(e) =>
                      onChange(
                        questions.map((row) =>
                          row.id === q.id
                            ? { ...row, explanation: e.target.value }
                            : row,
                        ),
                      )
                    }
                  />
                </Field>
              </div>
              {canManage ? (
                <div className="mt-3 flex gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    loading={busy}
                    onClick={() => saveQuestion(q)}
                  >
                    Save
                  </Button>
                  <button
                    type="button"
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                    onClick={() => removeQuestion(q.id)}
                  >
                    <Trash2 className="size-4" /> Delete
                  </button>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
