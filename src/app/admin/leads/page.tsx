"use client";

import { useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import {
  CheckCircle2,
  Download,
  Eye,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import { adminLeads, type AdminLead } from "@/lib/admin-api";
import { Button, EmptyState, LoadingRow, PageHeader, Pagination, Select, Table, Td, Th, Thead, Tr } from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { useConfirm, ConfirmDialog } from "@/components/admin/ConfirmDialog";

const SOURCES: { value: string; label: string }[] = [
  { value: "COURSE_INQUIRY", label: "Course inquiry" },
  { value: "CONTACT", label: "Contact form" },
  { value: "BLOG_QUERY", label: "General enquiry" },
  { value: "NEWSLETTER", label: "Newsletter" },
  { value: "WEBINAR_REGISTRATION", label: "Webinar registration" },
  { value: "INTERVIEW_ADVISOR", label: "Interview advisor" },
  { value: "MEETUP_REGISTRATION", label: "Meetup registration" },
  { value: "BROCHURE_DOWNLOAD", label: "Brochure / curriculum / ebook / coupon" },
  { value: "CORPORATE_TRAINING", label: "Corporate training" },
  { value: "CONSULTING_WORKSHOP", label: "Consulting workshop" },
  { value: "PLACEMENT_APPLICATION", label: "Placement application" },
  { value: "CAREER_APPLICATION", label: "Career application" },
];

type DatePreset = "all" | "day" | "week" | "month" | "3month" | "6month" | "year";

const DATE_PRESETS: { value: DatePreset; label: string }[] = [
  { value: "all", label: "All time" },
  { value: "day", label: "Today / last 24h" },
  { value: "week", label: "Last 7 days" },
  { value: "month", label: "Last 30 days" },
  { value: "3month", label: "Last 3 months" },
  { value: "6month", label: "Last 6 months" },
  { value: "year", label: "Last 12 months" },
];

const HIDDEN_PAYLOAD_KEYS = new Set([
  "displaySource",
  "origin",
  "originLabel",
  "turnstileToken",
  "countryCode",
  "phoneNational",
  "downloadUrl",
  "pdfs",
  "pdfCount",
  "courseId",
  "blogSlug",
  "eventSlug",
  "categorySlug",
  "mediaAssetId",
  "resumeMimeType",
]);

const PAYLOAD_LABELS: Record<string, string> = {
  firstName: "First name",
  lastName: "Last name",
  company: "Company",
  jobTitle: "Job title",
  employees: "Team size",
  trainingMode: "Training mode",
  timeline: "Timeline",
  hearAbout: "How they found us",
  interest: "Interest",
  interestLabel: "Interest",
  reason: "Reason",
  reasonLabel: "Reason for contact",
  courseTitle: "Course",
  course: "Course",
  blogTitle: "Blog post",
  eventTitle: "Event",
  categoryLabel: "Category",
  toolTitle: "Tool / Template",
  toolId: "Tool ID",
  resourceTitle: "Resource",
  variant: "Download type",
  couponCode: "Coupon code",
  discountLabel: "Offer",
  discountPercent: "Discount %",
  headline: "Promo headline",
  page: "Submitted on page",
  mode: "Mode",
  requirement: "Requirement",
  applyingFor: "Applying for",
  areaOfInterest: "Area of interest",
  certification: "Certification",
  aspirations: "Aspirations & expectations",
  careerType: "Application track",
  roleTitle: "Position / Specialization",
  resumeUrl: "Profile / Resume",
  resumeFileName: "Resume file",
};

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

function asPayload(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function str(payload: Record<string, unknown>, key: string) {
  return typeof payload[key] === "string" ? payload[key].trim() : "";
}

function createdAfterForPreset(preset: DatePreset): string | undefined {
  if (preset === "all") return undefined;
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  const map: Record<Exclude<DatePreset, "all">, number> = {
    day: day,
    week: 7 * day,
    month: 30 * day,
    "3month": 90 * day,
    "6month": 180 * day,
    year: 365 * day,
  };
  return new Date(now - map[preset]).toISOString();
}

function formatSource(source: string, payloadJson?: unknown, relatedEntityType?: string | null) {
  const payload = asPayload(payloadJson);

  if (str(payload, "origin") === "career" || Boolean(str(payload, "careerType"))) {
    const isTrainer = str(payload, "careerType") === "TRAINER";
    const role = str(payload, "areaOfInterest") || str(payload, "applyingFor") || str(payload, "roleTitle");
    return isTrainer
      ? `Trainer application · ${role || "General"}`
      : `Career application · ${role || "Other Roles"}`;
  }

  if (str(payload, "origin") === "placement" || source === "PLACEMENT_APPLICATION") {
    const role = str(payload, "applyingFor");
    return role ? `Placement · ${role}` : "Placement application";
  }

  if (source === "BLOG_QUERY") {
    const display = str(payload, "displaySource") || str(payload, "originLabel");
    return display || "General enquiry";
  }

  if (source === "COURSE_INQUIRY") {
    return str(payload, "displaySource") || "Course inquiry";
  }

  if (source === "INTERVIEW_ADVISOR") {
    const display = str(payload, "displaySource");
    if (display) return display;
    return str(payload, "origin") === "practice-exam"
      ? "Practice test / Mock exam"
      : "Interview advisor";
  }

  if (source === "WEBINAR_REGISTRATION") {
    const title = str(payload, "webinarTitle") || str(payload, "title");
    return title ? `Webinar · ${title}` : "Webinar registration";
  }

  if (source === "MEETUP_REGISTRATION") {
    const title = str(payload, "meetupTitle") || str(payload, "title");
    return title ? `Meetup · ${title}` : "Meetup registration";
  }

  if (source === "BROCHURE_DOWNLOAD") {
    const variant = str(payload, "variant");
    const course =
      str(payload, "courseTitle") || str(payload, "course") || str(payload, "resourceTitle");
    if (variant === "coupon") {
      const code = str(payload, "couponCode");
      return code ? `Claim offer · ${code}` : "Claim offer";
    }
    if (variant === "curriculum") return course ? `Curriculum · ${course}` : "Curriculum download";
    if (variant === "brochure") return course ? `Brochure · ${course}` : "Brochure download";
    if (variant === "ebook") {
      const title = str(payload, "resourceTitle") || str(payload, "ebookTitle") || course;
      return title ? `Ebook · ${title}` : "Ebook download";
    }
    if (
      variant === "tool" ||
      relatedEntityType === "FreeTool" ||
      str(payload, "page").includes("free-tools-and-techniques") ||
      Boolean(str(payload, "toolTitle")) ||
      Boolean(str(payload, "toolId"))
    ) {
      const title = str(payload, "toolTitle") || str(payload, "resourceTitle") || course;
      return title ? `Tool · ${title}` : "Tool & template download";
    }
    if (course) return `Download · ${course}`;
  }

  if (source === "CONTACT") {
    const reason = str(payload, "reasonLabel") || str(payload, "reason");
    return reason ? `Contact · ${reason}` : "Contact form";
  }

  const known = SOURCES.find((s) => s.value === source);
  return known?.label || String(source).replaceAll("_", " ");
}

function formatValue(value: unknown): ReactNode {
  if (value == null || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "string" && /^https?:\/\//i.test(value)) {
    return (
      <a href={value} target="_blank" rel="noopener noreferrer" className="text-primary-700 hover:underline">
        Open file
      </a>
    );
  }
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function humanPayloadLabel(key: string) {
  return PAYLOAD_LABELS[key] || key.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase()).replaceAll("_", " ");
}

function DetailRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-1 border-b border-slate-100 py-3 sm:grid-cols-[150px_1fr] sm:gap-4">
      <dt className="text-xs font-semibold tracking-wide text-slate-500 uppercase">{label}</dt>
      <dd className="text-sm text-slate-900 wrap-break-word whitespace-pre-wrap">{value}</dd>
    </div>
  );
}

function leadExportRows(leads: AdminLead[]) {
  return leads.map((lead) => {
    const payload = asPayload(lead.payloadJson);
    return {
      Name: lead.name || "",
      Email: lead.email || "",
      Phone: lead.phone || "",
      Source: formatSource(String(lead.source), lead.payloadJson, lead.relatedEntityType),
      Message: lead.message || "",
      Status: lead.handledAt ? "Handled" : "Unhandled",
      Received: new Date(lead.createdAt).toLocaleString(),
      "Handled at": lead.handledAt ? new Date(lead.handledAt).toLocaleString() : "",
      Company: str(payload, "company"),
      "Job title": str(payload, "jobTitle"),
      Course: str(payload, "courseTitle") || str(payload, "course") || str(payload, "resourceTitle"),
      "Blog post": str(payload, "blogTitle"),
      Category: str(payload, "categoryLabel"),
      Reason: str(payload, "reasonLabel") || str(payload, "reason"),
      Interest: str(payload, "interestLabel") || str(payload, "interest"),
      "Area of interest": str(payload, "areaOfInterest"),
      Certification: str(payload, "certification"),
      Page: str(payload, "page"),
      "Download type": str(payload, "variant"),
    };
  });
}

function downloadCsv(filename: string, rows: Record<string, string>[]) {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]!);
  const escape = (v: string) => {
    const s = String(v ?? "");
    if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  };
  const body = [
    headers.map(escape).join(","),
    ...rows.map((row) => headers.map((h) => escape(row[h] ?? "")).join(",")),
  ].join("\r\n");
  // BOM so Excel opens UTF-8 correctly
  const blob = new Blob(["\uFEFF" + body], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function LeadDetailModal({
  lead,
  loading,
  canManage,
  acting,
  onClose,
  onToggleHandled,
  onDelete,
  onRestore,
}: {
  lead: AdminLead | null;
  loading: boolean;
  canManage: boolean;
  acting: boolean;
  onClose: () => void;
  onToggleHandled: () => void;
  onDelete: () => void;
  onRestore?: () => void;
}) {
  const isClient = useIsClient();
  if (!isClient) return null;

  const payload = asPayload(lead?.payloadJson);
  const extraEntries = payload
    ? Object.entries(payload).filter(([key, value]) => {
        if (HIDDEN_PAYLOAD_KEYS.has(key)) return false;
        if (value == null || value === "") return false;
        // Skip duplicates already shown in core fields
        if (["courseTitle", "blogTitle", "displaySource", "reasonLabel", "applyingFor", "resumeUrl", "resumeFileName"].includes(key)) return false;
        return true;
      })
    : [];

  return createPortal(
    <div className="fixed inset-0 z-150 flex items-end justify-center p-0 sm:items-center sm:p-4" role="presentation">
      <button type="button" aria-label="Close" className="absolute inset-0 cursor-pointer bg-slate-900/50" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="lead-detail-title"
        className="relative z-10 flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-xl sm:rounded-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wide text-primary-700 uppercase">Enquiry details</p>
            <h2 id="lead-detail-title" className="mt-0.5 truncate font-heading text-lg font-bold text-slate-900">
              {lead?.name || "Lead"}
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              {lead ? formatSource(String(lead.source), lead.payloadJson, lead.relatedEntityType) : "Loading…"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-2">
          {loading || !lead ? (
            <p className="py-10 text-center text-sm text-slate-500">Loading lead…</p>
          ) : (
            <>
              <section className="rounded-xl bg-slate-50 px-4 py-3">
                <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Contact</p>
                <p className="mt-1 font-semibold text-slate-900">{lead.name || "—"}</p>
                <div className="mt-1 flex flex-col gap-0.5 text-sm text-slate-600">
                  {lead.email ? (
                    <a href={`mailto:${lead.email}`} className="text-primary-700 hover:underline">
                      {lead.email}
                    </a>
                  ) : (
                    <span>No email</span>
                  )}
                  {lead.phone ? (
                    <a href={`tel:${lead.phone}`} className="hover:underline">
                      {lead.phone}
                    </a>
                  ) : null}
                </div>
              </section>

              <dl className="mt-2">
                <DetailRow label="Source" value={formatSource(String(lead.source), lead.payloadJson)} />
                {str(payload, "courseTitle") || str(payload, "course") ? (
                  <DetailRow label="Course" value={str(payload, "courseTitle") || str(payload, "course")} />
                ) : null}
                {str(payload, "blogTitle") ? <DetailRow label="Blog post" value={str(payload, "blogTitle")} /> : null}
                {str(payload, "categoryLabel") ? <DetailRow label="Category" value={str(payload, "categoryLabel")} /> : null}
                {str(payload, "company") ? <DetailRow label="Company" value={str(payload, "company")} /> : null}
                {str(payload, "jobTitle") ? <DetailRow label="Job title" value={str(payload, "jobTitle")} /> : null}
                {str(payload, "reasonLabel") || str(payload, "reason") ? (
                  <DetailRow label="Reason" value={str(payload, "reasonLabel") || str(payload, "reason")} />
                ) : null}
                {str(payload, "interestLabel") || str(payload, "interest") ? (
                  <DetailRow label="Interest" value={str(payload, "interestLabel") || str(payload, "interest")} />
                ) : null}
                {str(payload, "applyingFor") ? <DetailRow label="Applying for" value={str(payload, "applyingFor")} /> : null}
                {str(payload, "resumeUrl") ? (
                  <DetailRow
                    label="Resume"
                    value={
                      <a
                        href={str(payload, "resumeUrl")}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary-700 hover:underline"
                      >
                        {str(payload, "resumeFileName") || "Open file"}
                      </a>
                    }
                  />
                ) : null}
                <DetailRow label="Message" value={lead.message?.trim() || "—"} />
                <DetailRow
                  label="Status"
                  value={
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        lead.handledAt ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {lead.handledAt ? `Handled · ${new Date(lead.handledAt).toLocaleString()}` : "Unhandled"}
                    </span>
                  }
                />
                <DetailRow label="Received" value={new Date(lead.createdAt).toLocaleString()} />
                {str(payload, "page") ? <DetailRow label="Page" value={str(payload, "page")} /> : null}

                {extraEntries.length > 0 ? (
                  <>
                    <div className="pt-4 pb-1">
                      <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">More details</p>
                    </div>
                    {extraEntries.map(([key, value]) => (
                      <DetailRow key={key} label={humanPayloadLabel(key)} value={formatValue(value)} />
                    ))}
                  </>
                ) : null}
              </dl>
            </>
          )}
        </div>

        {lead && canManage ? (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3">
            {lead.deletedAt ? (
              <>
                <Button variant="ghost" loading={acting} onClick={onRestore}>
                  <RotateCcw className="size-3.5" /> Restore
                </Button>
                <Button variant="danger" loading={acting} onClick={onDelete}>
                  <Trash2 className="size-3.5" /> Delete forever
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" loading={acting} onClick={onToggleHandled}>
                  {lead.handledAt ? (
                    <>
                      <RotateCcw className="size-3.5" /> Reopen
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="size-3.5" /> Mark handled
                    </>
                  )}
                </Button>
                <Button variant="danger" loading={acting} onClick={onDelete}>
                  <Trash2 className="size-3.5" /> Delete lead
                </Button>
              </>
            )}
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}

export default function AdminLeadsPage() {
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";
  const confirmDialog = useConfirm();

  const [items, setItems] = useState<AdminLead[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState("");
  const [handled, setHandled] = useState<"all" | "true" | "false">("all");
  const [datePreset, setDatePreset] = useState<DatePreset>("all");
  const [showTrash, setShowTrash] = useState(false);
  const [confirmKind, setConfirmKind] = useState<"trash" | "permanent">("trash");
  const [actingId, setActingId] = useState<string | null>(null);
  const [bulkActing, setBulkActing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const [viewOpen, setViewOpen] = useState(false);
  const [viewLoading, setViewLoading] = useState(false);
  const [selected, setSelected] = useState<AdminLead | null>(null);

  const pageSize = 20;
  const createdAfter = useMemo(() => createdAfterForPreset(datePreset), [datePreset]);

  const listParams = useMemo(
    () => ({
      source: source || undefined,
      handled: handled === "all" ? undefined : handled === "true",
      createdAfter,
      includeDeleted: showTrash || undefined,
    }),
    [source, handled, createdAfter, showTrash],
  );

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await adminLeads.list({
          page,
          pageSize,
          ...listParams,
        });
        if (cancelled) return;
        setItems(res.items);
        setTotal(res.total);
        setSelectedIds(new Set());
      } catch (err) {
        if (!cancelled) toast.error(errorMessage(err, "Could not load leads."));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, listParams]);

  const allPageSelected = items.length > 0 && items.every((l) => selectedIds.has(l.id));
  const someSelected = selectedIds.size > 0;

  function toggleSelectAll() {
    if (allPageSelected) {
      setSelectedIds(new Set());
      return;
    }
    setSelectedIds(new Set(items.map((l) => l.id)));
  }

  function toggleOne(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function fetchFilteredLeads() {
    const pageSizeExport = 5000;
    const first = await adminLeads.list({ page: 1, pageSize: pageSizeExport, ...listParams });
    if (first.total <= first.items.length) return first.items;
    const pages = Math.ceil(first.total / pageSizeExport);
    const rest: AdminLead[] = [...first.items];
    for (let p = 2; p <= pages; p++) {
      const res = await adminLeads.list({ page: p, pageSize: pageSizeExport, ...listParams });
      rest.push(...res.items);
    }
    return rest;
  }

  async function exportLeads(scope: "filtered" | "selected") {
    setExporting(true);
    try {
      let leads: AdminLead[] = [];
      if (scope === "selected") {
        if (selectedIds.size === 0) {
          toast.error("Select at least one lead to export.");
          return;
        }
        leads = items.filter((l) => selectedIds.has(l.id));
        // If selection spans only current page, that's fine; also try to include any selected
        // that might not be on this page (none in our UX).
      } else {
        leads = await fetchFilteredLeads();
      }
      if (leads.length === 0) {
        toast.error("No leads to export for this filter.");
        return;
      }
      const stamp = new Date().toISOString().slice(0, 10);
      const label = scope === "selected" ? "selected" : datePreset === "all" ? "all" : datePreset;
      downloadCsv(`empiriclab-leads-${label}-${stamp}.csv`, leadExportRows(leads));
      toast.success(`Exported ${leads.length} lead${leads.length === 1 ? "" : "s"} (opens in Excel).`);
    } catch (err) {
      toast.error(errorMessage(err, "Export failed."));
    } finally {
      setExporting(false);
    }
  }

  async function openLead(lead: AdminLead) {
    setViewOpen(true);
    setSelected(lead);
    setViewLoading(true);
    try {
      const full = await adminLeads.get(lead.id);
      setSelected(full);
    } catch (err) {
      toast.error(errorMessage(err, "Could not load lead details."));
    } finally {
      setViewLoading(false);
    }
  }

  async function toggleHandled(lead: AdminLead) {
    setActingId(lead.id);
    try {
      const updated = lead.handledAt ? await adminLeads.markUnhandled(lead.id) : await adminLeads.markHandled(lead.id);
      setItems((prev) => prev.map((l) => (l.id === lead.id ? updated : l)));
      setSelected((prev) => (prev?.id === lead.id ? updated : prev));
      toast.success(lead.handledAt ? "Marked as unhandled." : "Marked as handled.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setActingId(null);
    }
  }

  function confirmDelete(lead: AdminLead) {
    const permanent = Boolean(lead.deletedAt) || showTrash;
    setConfirmKind(permanent ? "permanent" : "trash");
    confirmDialog.ask(async () => {
      setActingId(lead.id);
      try {
        if (permanent) {
          await adminLeads.permanentDelete(lead.id);
        } else {
          await adminLeads.remove(lead.id);
        }
        setItems((prev) => prev.filter((l) => l.id !== lead.id));
        setTotal((t) => Math.max(0, t - 1));
        setSelectedIds((prev) => {
          const next = new Set(prev);
          next.delete(lead.id);
          return next;
        });
        setViewOpen(false);
        setSelected(null);
        toast.success(permanent ? "Lead permanently deleted." : "Moved to trash.");
      } catch (err) {
        toast.error(
          errorMessage(
            err,
            permanent ? "Could not permanently delete lead." : "Could not move lead to trash.",
          ),
        );
      } finally {
        setActingId(null);
      }
    });
  }

  async function restoreLead(lead: AdminLead) {
    setActingId(lead.id);
    try {
      await adminLeads.restore(lead.id);
      setItems((prev) => prev.filter((l) => l.id !== lead.id));
      setTotal((t) => Math.max(0, t - 1));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(lead.id);
        return next;
      });
      setViewOpen(false);
      setSelected(null);
      toast.success("Lead restored.");
    } catch (err) {
      toast.error(errorMessage(err, "Could not restore lead."));
    } finally {
      setActingId(null);
    }
  }

  async function bulkMark(handledNext: boolean) {
    const ids = [...selectedIds];
    if (ids.length === 0) return;
    setBulkActing(true);
    try {
      await Promise.all(
        ids.map(async (id) => {
          const lead = items.find((l) => l.id === id);
          if (!lead) return;
          if (handledNext && !lead.handledAt) await adminLeads.markHandled(id);
          if (!handledNext && lead.handledAt) await adminLeads.markUnhandled(id);
        }),
      );
      setItems((prev) =>
        prev.map((l) => {
          if (!selectedIds.has(l.id)) return l;
          if (handledNext) return { ...l, handledAt: l.handledAt || new Date().toISOString() };
          return { ...l, handledAt: null };
        }),
      );
      toast.success(handledNext ? `Marked ${ids.length} as handled.` : `Reopened ${ids.length} lead(s).`);
      setSelectedIds(new Set());
    } catch (err) {
      toast.error(errorMessage(err, "Bulk update failed."));
    } finally {
      setBulkActing(false);
    }
  }

  function confirmBulkDelete() {
    const ids = [...selectedIds];
    if (ids.length === 0) return;
    const permanent = showTrash;
    setConfirmKind(permanent ? "permanent" : "trash");
    confirmDialog.ask(async () => {
      setBulkActing(true);
      try {
        await Promise.all(
          ids.map((id) => (permanent ? adminLeads.permanentDelete(id) : adminLeads.remove(id))),
        );
        setItems((prev) => prev.filter((l) => !selectedIds.has(l.id)));
        setTotal((t) => Math.max(0, t - ids.length));
        setSelectedIds(new Set());
        toast.success(
          permanent
            ? `Permanently deleted ${ids.length} lead${ids.length === 1 ? "" : "s"}.`
            : `Moved ${ids.length} lead${ids.length === 1 ? "" : "s"} to trash.`,
        );
      } catch (err) {
        toast.error(
          errorMessage(
            err,
            permanent ? "Bulk permanent delete failed." : "Bulk delete failed.",
          ),
        );
      } finally {
        setBulkActing(false);
      }
    });
  }

  async function bulkRestore() {
    const ids = [...selectedIds];
    if (ids.length === 0) return;
    setBulkActing(true);
    try {
      await Promise.all(ids.map((id) => adminLeads.restore(id)));
      setItems((prev) => prev.filter((l) => !selectedIds.has(l.id)));
      setTotal((t) => Math.max(0, t - ids.length));
      setSelectedIds(new Set());
      toast.success(`Restored ${ids.length} lead${ids.length === 1 ? "" : "s"}.`);
    } catch (err) {
      toast.error(errorMessage(err, "Bulk restore failed."));
    } finally {
      setBulkActing(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Leads"
        description="Enquiries from every form on the site — filter, select, and export."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" loading={exporting} onClick={() => exportLeads("filtered")}>
              <Download className="size-3.5" /> Export CSV
            </Button>
          </div>
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <Select
          value={source}
          onChange={(e) => {
            setSource(e.target.value);
            setPage(1);
          }}
          className="w-full sm:min-w-48 sm:flex-1"
        >
          <option value="">All sources</option>
          {SOURCES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </Select>
        <Select
          value={handled}
          onChange={(e) => {
            setHandled(e.target.value as "all" | "true" | "false");
            setPage(1);
          }}
          className="w-full sm:min-w-40 sm:flex-1"
        >
          <option value="all">All statuses</option>
          <option value="false">Unhandled</option>
          <option value="true">Handled</option>
        </Select>
        <Select
          value={datePreset}
          onChange={(e) => {
            setDatePreset(e.target.value as DatePreset);
            setPage(1);
          }}
          className="w-full sm:min-w-40 sm:flex-1"
        >
          {DATE_PRESETS.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </Select>
        <label className="flex shrink-0 cursor-pointer items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={showTrash}
            onChange={(e) => {
              setShowTrash(e.target.checked);
              setPage(1);
            }}
            className="size-4 cursor-pointer rounded border-slate-300 text-primary-700"
          />
          Show trash
        </label>
      </div>

      {someSelected ? (
        <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-primary-200 bg-primary-50/60 px-3 py-2.5">
          <span className="text-sm font-semibold text-slate-800">
            {selectedIds.size} selected
          </span>
          <button
            type="button"
            className="cursor-pointer text-xs font-semibold text-primary-700 hover:underline"
            onClick={() => setSelectedIds(new Set())}
          >
            Deselect all
          </button>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <Button variant="secondary" loading={exporting} onClick={() => exportLeads("selected")}>
              <Download className="size-3.5" /> Export selected
            </Button>
            {canManage ? (
              showTrash ? (
                <>
                  <Button variant="secondary" loading={bulkActing} onClick={() => void bulkRestore()}>
                    <RotateCcw className="size-3.5" /> Restore
                  </Button>
                  <Button variant="danger" loading={bulkActing} onClick={confirmBulkDelete}>
                    <Trash2 className="size-3.5" /> Delete forever
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="secondary" loading={bulkActing} onClick={() => bulkMark(true)}>
                    <CheckCircle2 className="size-3.5" /> Mark handled
                  </Button>
                  <Button variant="ghost" loading={bulkActing} onClick={() => bulkMark(false)}>
                    <RotateCcw className="size-3.5" /> Reopen
                  </Button>
                  <Button variant="danger" loading={bulkActing} onClick={confirmBulkDelete}>
                    <Trash2 className="size-3.5" /> Delete
                  </Button>
                </>
              )
            ) : null}
          </div>
        </div>
      ) : null}

      <Table>
        <Thead>
          <tr>
            <Th className="w-10">
              <input
                type="checkbox"
                checked={allPageSelected}
                onChange={toggleSelectAll}
                aria-label="Select all on this page"
                className="size-4 cursor-pointer rounded border-slate-300"
              />
            </Th>
            <Th>Name / Contact</Th>
            <Th>Source</Th>
            <Th>Received</Th>
            <Th>Status</Th>
            <Th className="text-right">Actions</Th>
          </tr>
        </Thead>
        <tbody>
          {loading ? (
            <LoadingRow colSpan={6} />
          ) : items.length === 0 ? (
            <tr>
              <td colSpan={6}>
                <EmptyState message={showTrash ? "Trash is empty." : "No leads match these filters."} />
              </td>
            </tr>
          ) : (
            items.map((lead) => (
              <Tr key={lead.id}>
                <Td>
                  <input
                    type="checkbox"
                    checked={selectedIds.has(lead.id)}
                    onChange={() => toggleOne(lead.id)}
                    aria-label={`Select ${lead.name || lead.email || "lead"}`}
                    className="size-4 cursor-pointer rounded border-slate-300"
                  />
                </Td>
                <Td>
                  <p className="font-semibold text-slate-900">{lead.name || "—"}</p>
                  <p className="truncate text-xs text-slate-500">{lead.email || lead.phone || ""}</p>
                </Td>
                <Td>
                  <p className="line-clamp-2 max-w-55 text-xs font-medium text-slate-600 sm:max-w-70">
                    {formatSource(String(lead.source), lead.payloadJson, lead.relatedEntityType)}
                  </p>
                </Td>
                <Td className="whitespace-nowrap text-xs text-slate-500">
                  {new Date(lead.createdAt).toLocaleString()}
                </Td>
                <Td>
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      lead.handledAt ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {lead.handledAt ? "Handled" : "Unhandled"}
                  </span>
                </Td>
                <Td>
                  <div className="flex flex-wrap items-center justify-end gap-1">
                    <Button variant="ghost" onClick={() => openLead(lead)} aria-label="View lead">
                      <Eye className="size-3.5" /> View
                    </Button>
                    {canManage ? (
                      showTrash ? (
                        <>
                          <Button variant="ghost" loading={actingId === lead.id} onClick={() => void restoreLead(lead)}>
                            <RotateCcw className="size-3.5" /> Restore
                          </Button>
                          <Button variant="ghost" loading={actingId === lead.id} onClick={() => confirmDelete(lead)}>
                            <Trash2 className="size-3.5 text-red-600" /> Delete forever
                          </Button>
                        </>
                      ) : (
                        <Button variant="ghost" loading={actingId === lead.id} onClick={() => toggleHandled(lead)}>
                          {lead.handledAt ? (
                            <>
                              <RotateCcw className="size-3.5" /> Reopen
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="size-3.5" /> Handled
                            </>
                          )}
                        </Button>
                      )
                    ) : null}
                  </div>
                </Td>
              </Tr>
            ))
          )}
        </tbody>
      </Table>

      <Pagination page={page} pageSize={pageSize} total={total} onPageChange={setPage} />

      {viewOpen ? (
        <LeadDetailModal
          lead={selected}
          loading={viewLoading}
          canManage={canManage}
          acting={actingId === selected?.id}
          onClose={() => {
            setViewOpen(false);
            setSelected(null);
          }}
          onToggleHandled={() => {
            if (selected) void toggleHandled(selected);
          }}
          onDelete={() => {
            if (selected) confirmDelete(selected);
          }}
          onRestore={() => {
            if (selected) void restoreLead(selected);
          }}
        />
      ) : null}

      <ConfirmDialog
        open={confirmDialog.open}
        title={confirmKind === "permanent" ? "Permanently delete lead(s)?" : "Move lead(s) to trash?"}
        description={
          confirmKind === "permanent"
            ? "This will permanently delete the lead from the database. This action cannot be undone."
            : "The lead will be moved to trash and its session registration will be released."
        }
        confirmLabel={confirmKind === "permanent" ? "Delete forever" : "Move to trash"}
        destructive
        loading={confirmDialog.loading}
        onConfirm={confirmDialog.confirm}
        onCancel={confirmDialog.cancel}
      />
    </div>
  );
}
