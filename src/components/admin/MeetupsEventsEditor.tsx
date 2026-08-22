"use client";

import { useEffect, useState } from "react";
import { ChevronDown, Plus, Trash2 } from "lucide-react";
import {
  adminResources,
  type AdminMediaAsset,
  type AdminResourceItem,
  type ContentStatus,
} from "@/lib/admin-api";
import {
  Button,
  Card,
  Checkbox,
  Field,
  Input,
  Select,
  Spinner,
  Textarea,
} from "@/components/admin/ui";
import { MediaPickerField } from "@/components/admin/MediaPickerField";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { bustCmsCache } from "@/lib/cms-revalidate";

type MeetupDraft = {
  id?: string;
  version?: number;
  title: string;
  slug: string;
  topic: string;
  location: string;
  city: string;
  mode: string;
  meetingUrl: string;
  venueName: string;
  address: string;
  googleMapsUrl: string;
  isCancelled: boolean;
  cancelledAt: string | null;
  scheduledAt: string;
  timeLabel: string;
  durationLabel: string;
  seatsLabel: string;
  attendeesLabel: string;
  ratingLabel: string;
  hostName: string;
  hostRole: string;
  isFree: boolean;
  summary: string;
  agendaText: string;
  whatToExpectText: string;
  takeawaysText: string;
  iconKey: string;
  tone: string;
  heroMediaId: string | null;
  heroImageUrl: string;
  status: ContentStatus;
  order: number;
};

function linesFromJson(value: unknown): string {
  if (Array.isArray(value))
    return value.filter((v) => typeof v === "string").join("\n");
  if (typeof value === "string") return value;
  return "";
}

function jsonFromLines(text: string): string[] {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

function toDateTimeLocal(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

function emptyMeetup(): MeetupDraft {
  return {
    title: "",
    slug: "",
    topic: "",
    location: "",
    city: "",
    mode: "offline",
    meetingUrl: "",
    venueName: "",
    address: "",
    googleMapsUrl: "",
    isCancelled: false,
    cancelledAt: null,
    scheduledAt: "",
    timeLabel: "",
    durationLabel: "",
    seatsLabel: "",
    attendeesLabel: "",
    ratingLabel: "",
    hostName: "",
    hostRole: "",
    isFree: true,
    summary: "",
    agendaText: "",
    whatToExpectText: "",
    takeawaysText: "",
    iconKey: "lucide:users",
    tone: "blue",
    heroMediaId: null,
    heroImageUrl: "",
    status: "DRAFT",
    order: 0,
  };
}

function fromApi(item: AdminResourceItem): MeetupDraft {
  return {
    id: item.id,
    version: item.version as number | undefined,
    title: (item.title as string) ?? "",
    slug: (item.slug as string) ?? "",
    topic: (item.topic as string) ?? "",
    location: (item.location as string) ?? "",
    city: (item.city as string) ?? "",
    mode: (item.mode as string) ?? "offline",
    meetingUrl: (item.meetingUrl as string) ?? "",
    venueName: (item.venueName as string) ?? (item.location as string) ?? "",
    address: (item.address as string) ?? "",
    googleMapsUrl: (item.googleMapsUrl as string) ?? "",
    isCancelled: Boolean(item.isCancelled),
    cancelledAt: (item.cancelledAt as string | null) ?? null,
    scheduledAt: toDateTimeLocal(item.scheduledAt as string | null),
    timeLabel: (item.timeLabel as string) ?? "",
    durationLabel: (item.durationLabel as string) ?? "",
    seatsLabel: (item.seatsLabel as string) ?? "",
    attendeesLabel: (item.attendeesLabel as string) ?? "",
    ratingLabel: (item.ratingLabel as string) ?? "",
    hostName: (item.hostName as string) ?? "",
    hostRole: (item.hostRole as string) ?? "",
    isFree: item.isFree !== false,
    summary: (item.summary as string) ?? "",
    agendaText: linesFromJson(item.agenda ?? item.agendaJson),
    whatToExpectText: linesFromJson(item.whatToExpect ?? item.whatToExpectJson),
    takeawaysText: linesFromJson(item.takeaways ?? item.takeawaysJson),
    iconKey: (item.iconKey as string) || "lucide:users",
    tone: (item.tone as string) || "blue",
    heroMediaId: (item.heroMediaId as string | null) ?? null,
    heroImageUrl: (item.heroImageUrl as string) ?? "",
    status: (item.status as ContentStatus) ?? "DRAFT",
    order: typeof item.order === "number" ? item.order : 0,
  };
}

function toPayload(draft: MeetupDraft) {
  const isOnline = draft.mode === "online";
  return {
    title: draft.title,
    slug: draft.slug || undefined,
    topic: draft.topic || null,
    location: isOnline ? "Online" : (draft.venueName || draft.location || null),
    city: isOnline ? "Online" : (draft.city || null),
    mode: draft.mode || null,
    meetingUrl: isOnline ? (draft.meetingUrl || null) : null,
    venueName: !isOnline ? (draft.venueName || draft.location || null) : null,
    address: !isOnline ? (draft.address || null) : null,
    googleMapsUrl: !isOnline ? (draft.googleMapsUrl || null) : null,
    isCancelled: draft.status === "PUBLISHED" ? false : draft.isCancelled,
    cancelledAt: draft.status === "PUBLISHED" ? null : draft.cancelledAt,
    scheduledAt: draft.scheduledAt
      ? new Date(draft.scheduledAt).toISOString()
      : null,
    timeLabel: draft.timeLabel || null,
    durationLabel: draft.durationLabel || null,
    seatsLabel: draft.seatsLabel || null,
    attendeesLabel: draft.attendeesLabel || null,
    ratingLabel: draft.ratingLabel || null,
    hostName: draft.hostName || null,
    hostRole: draft.hostRole || null,
    isFree: draft.isFree,
    summary: draft.summary || null,
    agendaJson: jsonFromLines(draft.agendaText),
    whatToExpectJson: jsonFromLines(draft.whatToExpectText),
    takeawaysJson: jsonFromLines(draft.takeawaysText),
    iconKey: draft.iconKey || null,
    tone: draft.tone || null,
    heroMediaId: draft.heroMediaId,
    order: draft.order,
    status: draft.status,
  };
}

function placementFor(
  draft: MeetupDraft,
  now = Date.now(),
): "upcoming" | "highlight" | "unset" {
  if (!draft.scheduledAt) return "unset";
  return new Date(draft.scheduledAt).getTime() < now ? "highlight" : "upcoming";
}

/**
 * Inline meetup events editor for the single Meetups page-settings screen.
 * Future-dated published meetups → Upcoming; past → Recent Highlights.
 */
export default function MeetupsEventsEditor({
  canManage,
}: {
  canManage: boolean;
}) {
  const toast = useToast();
  const client = adminResources("meetups");
  const [items, setItems] = useState<MeetupDraft[]>([]);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState<string | "new" | null>(null);
  const [draft, setDraft] = useState<MeetupDraft | null>(null);
  const [saving, setSaving] = useState(false);
  const [now] = useState(() => Date.now());
  const [cancelModalItem, setCancelModalItem] = useState<MeetupDraft | null>(null);
  const [cancelling, setCancelling] = useState(false);

  async function reload() {
    const res = await client.list({ pageSize: 100 });
    const mapped = (res.items ?? [])
      .map(fromApi)
      .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
    setItems(mapped);
  }

  useEffect(() => {
    let cancelled = false;
    client
      .list({ pageSize: 100 })
      .then((res) => {
        if (!cancelled) {
          const mapped = (res.items ?? [])
            .map(fromApi)
            .sort(
              (a, b) => a.order - b.order || a.title.localeCompare(b.title),
            );
          setItems(mapped);
        }
      })
      .catch((err) => {
        if (!cancelled)
          toast.error(errorMessage(err, "Could not load meetups."));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function startNew() {
    const next = emptyMeetup();
    next.order = items.length;
    setDraft(next);
    setOpenId("new");
  }

  function startEdit(item: MeetupDraft) {
    setDraft({ ...item });
    setOpenId(item.id ?? null);
  }

  async function handleSave() {
    if (!draft || !draft.title.trim()) {
      toast.error("Title is required.");
      return;
    }
    setSaving(true);
    try {
      const payload = toPayload(draft);
      if (!draft.id) {
        const created = await client.create(payload);
        if (draft.status === "PUBLISHED") {
          await client.publish(created.id);
        } else if (draft.status === "ARCHIVED") {
          await client.archive(created.id);
        }
        bustCmsCache();
        const where = placementFor(draft);
        toast.success(
          draft.status === "DRAFT"
            ? "Saved as draft."
            : draft.status === "ARCHIVED"
              ? "Saved as archived."
              : where === "highlight"
                ? "Saved. This past meetup will show under Recent Highlights (with takeaways)."
                : "Saved. This meetup will show under Upcoming Meetups.",
        );
      } else {
        const updated = await client.update(draft.id, {
          ...payload,
          version: draft.version,
        });
        if (draft.status === "PUBLISHED" && updated.status !== "PUBLISHED") {
          await client.publish(draft.id);
        } else if (
          draft.status === "ARCHIVED" &&
          updated.status !== "ARCHIVED"
        ) {
          await client.archive(draft.id);
        }
        bustCmsCache();
        const where = placementFor(draft);
        toast.success(
          draft.status === "DRAFT"
            ? "Saved as draft."
            : draft.status === "ARCHIVED"
              ? "Saved as archived."
              : where === "highlight"
                ? "Saved. Check Recent Highlights on the public page for takeaways."
                : "Saved. Takeaways appear only after the event date (Recent Highlights).",
        );
      }
      setOpenId(null);
      setDraft(null);
      await reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handlePublish(item: MeetupDraft) {
    if (!item.id) return;
    try {
      await client.publish(item.id);
      bustCmsCache();
      toast.success("Published — live on the public page.");
      if (draft && draft.id === item.id) {
        setDraft({ ...draft, status: "PUBLISHED", isCancelled: false, cancelledAt: null });
      }
      await reload();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  async function handleDelete(item: MeetupDraft) {
    if (!item.id || !confirm(`Remove “${item.title}”?`)) return;
    try {
      await client.softDelete(item.id);
      bustCmsCache();
      toast.success("Meetup removed.");
      if (openId === item.id) {
        setOpenId(null);
        setDraft(null);
      }
      await reload();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  async function handleConfirmCancel() {
    if (!cancelModalItem?.id) return;
    setCancelling(true);
    try {
      await client.cancelMeetup(cancelModalItem.id);
      bustCmsCache();
      toast.success("Meetup cancelled and cancellation notification sent.");
      setCancelModalItem(null);
      if (openId === cancelModalItem.id) {
        setOpenId(null);
        setDraft(null);
      }
      await reload();
    } catch (err) {
      toast.error(errorMessage(err, "Failed to cancel meetup."));
    } finally {
      setCancelling(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-10">
        <Spinner />
      </div>
    );
  }

  const upcomingCount = items.filter(
    (i) =>
      i.status === "PUBLISHED" &&
      !i.isCancelled &&
      i.scheduledAt &&
      new Date(i.scheduledAt).getTime() >= now,
  ).length;
  const pastCount = items.filter(
    (i) =>
      !i.isCancelled &&
      i.scheduledAt &&
      new Date(i.scheduledAt).getTime() < now,
  ).length;

  return (
    <div className="space-y-4">
      <Card>
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-heading text-base font-bold text-slate-900">
              Meetup events
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-slate-500">
              One list powers both public sections. Set a{" "}
              <span className="font-semibold text-slate-700">future date</span>{" "}
              → Upcoming Meetups. Set a{" "}
              <span className="font-semibold text-slate-700">past date</span> →
              Recent Highlights (where takeaways show).
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {items.length} total · {upcomingCount} upcoming · {pastCount}{" "}
              highlights
            </p>
          </div>
          {canManage ? (
            <Button type="button" variant="secondary" onClick={startNew}>
              <Plus className="size-3.5" /> Add meetup
            </Button>
          ) : null}
        </div>

        {items.length === 0 && openId !== "new" ? (
          <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
            No meetups yet — add one to populate Upcoming / Highlights on the
            public page.
          </p>
        ) : null}

        <ul className="space-y-3">
          {items.map((item) => {
            const isOpen = openId === item.id;
            const when = item.scheduledAt ? new Date(item.scheduledAt) : null;
            const isPast = when ? when.getTime() < now : false;
            return (
              <li
                key={item.id}
                className="overflow-hidden rounded-xl border border-slate-200"
              >
                <button
                  type="button"
                  className="flex w-full cursor-pointer items-center gap-3 bg-white px-4 py-3 text-left hover:bg-slate-50"
                  onClick={() =>
                    isOpen ? (setOpenId(null), setDraft(null)) : startEdit(item)
                  }
                >
                  {item.heroImageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.heroImageUrl}
                      alt=""
                      className="size-12 rounded-lg object-cover"
                    />
                  ) : (
                    <span className="inline-flex size-12 items-center justify-center rounded-lg bg-slate-100 text-xs text-slate-400">
                      No img
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {item.title}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {item.topic || "No topic"} · {item.mode === "online" ? "Online" : "On-site"} ·{" "}
                      {item.isCancelled ? "Cancelled" : item.status}
                      {when ? ` · ${when.toLocaleDateString()}` : ""}
                    </p>
                    {item.isCancelled ? (
                      <span className="mt-1 inline-flex rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold tracking-wide text-rose-700 uppercase">
                        Cancelled · Notified
                      </span>
                    ) : item.status === "PUBLISHED" ? (
                      <span
                        className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase ${
                          isPast
                            ? "bg-amber-50 text-amber-800"
                            : "bg-emerald-50 text-emerald-800"
                        }`}
                      >
                        {isPast
                          ? "Shows in Recent Highlights"
                          : "Shows in Upcoming"}
                      </span>
                    ) : item.status === "ARCHIVED" ? (
                      <span className="mt-1 inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold tracking-wide text-slate-500 uppercase">
                        Archived — not on public page
                      </span>
                    ) : (
                      <span className="mt-1 inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold tracking-wide text-slate-500 uppercase">
                        Draft — not on public page
                      </span>
                    )}
                  </div>
                  <ChevronDown
                    className={`size-4 shrink-0 text-slate-400 transition ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {isOpen && draft && draft.id === item.id ? (
                  <MeetupForm
                    draft={draft}
                    setDraft={setDraft}
                    canManage={canManage}
                    saving={saving}
                    now={now}
                    onSave={handleSave}
                    onPublish={() => handlePublish(item)}
                    onDelete={() => handleDelete(item)}
                    onCancelMeetup={() => setCancelModalItem(item)}
                    onCancel={() => {
                      setOpenId(null);
                      setDraft(null);
                    }}
                  />
                ) : null}
              </li>
            );
          })}
        </ul>

        {openId === "new" && draft && !draft.id ? (
          <div className="mt-3 overflow-hidden rounded-xl border border-primary-700/30">
            <div className="bg-primary-700/5 px-4 py-2 text-xs font-semibold tracking-wide text-primary-700 uppercase">
              New meetup
            </div>
            <MeetupForm
              draft={draft}
              setDraft={setDraft}
              canManage={canManage}
              saving={saving}
              now={now}
              onSave={handleSave}
              onCancel={() => {
                setOpenId(null);
                setDraft(null);
              }}
            />
          </div>
        ) : null}
      </Card>

      {cancelModalItem ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="font-heading text-lg font-bold text-slate-900">
              Cancel Meetup
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Are you sure you want to cancel <strong className="text-slate-900">“{cancelModalItem.title}”</strong>?
            </p>
            <p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
              An automated cancellation email will be immediately dispatched to all registered attendees, and the meetup status will be set to Archived.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <Button
                type="button"
                variant="ghost"
                disabled={cancelling}
                onClick={() => setCancelModalItem(null)}
              >
                Never mind
              </Button>
              <Button
                type="button"
                loading={cancelling}
                className="bg-rose-600 text-white hover:bg-rose-700"
                onClick={handleConfirmCancel}
              >
                Confirm & Send Cancellation Emails
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function SectionTitle({ title, help }: { title: string; help: string }) {
  return (
    <div className="sm:col-span-2 border-b border-slate-200 pb-2">
      <p className="text-sm font-bold text-slate-900">{title}</p>
      <p className="mt-0.5 text-xs text-slate-500">{help}</p>
    </div>
  );
}

function MeetupForm({
  draft,
  setDraft,
  canManage,
  saving,
  now,
  onSave,
  onPublish,
  onDelete,
  onCancelMeetup,
  onCancel,
}: {
  draft: MeetupDraft;
  setDraft: (d: MeetupDraft) => void;
  canManage: boolean;
  saving: boolean;
  now: number;
  onSave: () => void;
  onPublish?: () => void;
  onDelete?: () => void;
  onCancelMeetup?: () => void;
  onCancel: () => void;
}) {
  function patch(p: Partial<MeetupDraft>) {
    setDraft({ ...draft, ...p });
  }

  const placement = placementFor(draft, now);
  const isOnline = draft.mode === "online";

  return (
    <div className="space-y-4 border-t border-slate-100 bg-slate-50/60 p-4">
      {draft.isCancelled ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800">
          <div>
            <span className="font-bold">Meetup Cancelled:</span> This meetup was cancelled and an email was sent to all registered participants.
          </div>
          {canManage ? (
            <Button
              type="button"
              variant="secondary"
              className="bg-white text-slate-800 shadow-xs hover:bg-slate-50"
              onClick={() => {
                patch({ isCancelled: false, cancelledAt: null, status: "PUBLISHED" });
                if (onPublish) onPublish();
              }}
            >
              Un-cancel & Re-publish
            </Button>
          ) : null}
        </div>
      ) : placement !== "unset" ? (
        <div
          className={`rounded-xl border px-3.5 py-2.5 text-sm ${
            placement === "highlight"
              ? "border-amber-200 bg-amber-50 text-amber-950"
              : "border-emerald-200 bg-emerald-50 text-emerald-950"
          }`}
        >
          {placement === "highlight" ? (
            <>
              <span className="font-semibold">Past date</span> — this meetup
              automatically appears under{" "}
              <span className="font-semibold">Recent Highlights</span> on the public page. Takeaways, attendance count, and ratings are generated dynamically by the backend from the meetup content.
            </>
          ) : (
            <>
              <span className="font-semibold">Future date</span> — this meetup
              appears under{" "}
              <span className="font-semibold">Upcoming Meetups</span> with full registration enabled. Once the scheduled time ends, it will automatically transition into Recent Highlights.
            </>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-600">
          Set a <span className="font-semibold">date & time</span> so we know
          whether this goes in Upcoming or Recent Highlights.
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <SectionTitle
          title="Basics"
          help="Title, topic, mode, and venue/link schedule visitors see on the public page."
        />
        <Field label="Meetup title" required className="sm:col-span-2">
          <Input
            value={draft.title}
            disabled={!canManage}
            onChange={(e) => patch({ title: e.target.value })}
          />
        </Field>
        <Field label="Topic" hint="Short label on the card, e.g. Scrum">
          <Input
            value={draft.topic}
            disabled={!canManage}
            onChange={(e) => patch({ topic: e.target.value })}
          />
        </Field>
        <Field label="Online / on-site / hybrid">
          <Select
            value={draft.mode}
            disabled={!canManage}
            onChange={(e) => patch({ mode: e.target.value })}
          >
            <option value="offline">On-site (In person)</option>
            <option value="online">Online (Virtual meeting)</option>
            <option value="hybrid">Hybrid</option>
          </Select>
        </Field>

        {isOnline ? (
          <Field
            label="Online Meeting Link (optional)"
            hint="Zoom, Google Meet, MS Teams, etc. (emails say 'meeting link will be sent soon' if left empty)"
            className="sm:col-span-2"
          >
            <Input
              value={draft.meetingUrl}
              disabled={!canManage}
              placeholder="https://meet.google.com/abc-defg-hij or https://zoom.us/j/..."
              onChange={(e) => patch({ meetingUrl: e.target.value })}
            />
          </Field>
        ) : (
          <>
            <Field
              label="Venue / Landmark name"
              hint="e.g. Empiric Learning Hub, Koramangala"
            >
              <Input
                value={draft.venueName || draft.location}
                disabled={!canManage}
                placeholder="Empiric Learning Hub"
                onChange={(e) =>
                  patch({ venueName: e.target.value, location: e.target.value })
                }
              />
            </Field>
            <Field label="City" hint="e.g. Bangalore">
              <Input
                value={draft.city}
                disabled={!canManage}
                placeholder="Bangalore"
                onChange={(e) => patch({ city: e.target.value })}
              />
            </Field>
            <Field
              label="Street address / Venue directions"
              hint="Full street address with floor / building details"
              className="sm:col-span-2"
            >
              <Input
                value={draft.address}
                disabled={!canManage}
                placeholder="4th Floor, 80 Feet Road, 4th Block, Koramangala"
                onChange={(e) => patch({ address: e.target.value })}
              />
            </Field>
            <Field
              label="Google Maps Link (optional)"
              hint="Location link on Google Maps (emails say 'location link will be shared soon' if left empty)"
              className="sm:col-span-2"
            >
              <Input
                value={draft.googleMapsUrl}
                disabled={!canManage}
                placeholder="https://maps.app.goo.gl/..."
                onChange={(e) => patch({ googleMapsUrl: e.target.value })}
              />
            </Field>
          </>
        )}

        <Field
          label="Date & time"
          hint="Future → Upcoming · Past → Highlights"
          required
        >
          <Input
            type="datetime-local"
            value={draft.scheduledAt}
            disabled={!canManage}
            onChange={(e) => patch({ scheduledAt: e.target.value })}
          />
        </Field>
        <Field
          label="Time shown on card"
          hint="Optional override, e.g. 06:30 pm – 08:30 pm IST"
        >
          <Input
            value={draft.timeLabel}
            disabled={!canManage}
            placeholder="06:30 pm – 08:30 pm IST"
            onChange={(e) => patch({ timeLabel: e.target.value })}
          />
        </Field>
        <Field label="Duration">
          <Input
            value={draft.durationLabel}
            disabled={!canManage}
            placeholder="2 hours"
            onChange={(e) => patch({ durationLabel: e.target.value })}
          />
        </Field>
        <Field label="Publish status">
          <Select
            value={draft.status}
            disabled={!canManage}
            onChange={(e) => patch({ status: e.target.value as ContentStatus })}
          >
            <option value="DRAFT">Draft (hidden)</option>
            <option value="PUBLISHED">Published (live)</option>
            <option value="ARCHIVED">Archived</option>
          </Select>
        </Field>
        <Field label="Display order" hint="Lower numbers appear first">
          <Input
            type="number"
            value={draft.order}
            disabled={!canManage}
            onChange={(e) => patch({ order: Number(e.target.value) || 0 })}
          />
        </Field>
        <Field label="URL slug" hint="Leave blank to auto-generate">
          <Input
            value={draft.slug}
            disabled={!canManage}
            placeholder="auto from title"
            onChange={(e) => patch({ slug: e.target.value })}
          />
        </Field>
        <div className="sm:col-span-2">
          <Checkbox
            label="Free meetup (shows a Free badge)"
            checked={draft.isFree}
            disabled={!canManage}
            onChange={(e) => patch({ isFree: e.target.checked })}
          />
        </div>
        <Field
          label="Short summary"
          className="sm:col-span-2"
          hint="1–2 sentences on the card / popup"
        >
          <Textarea
            value={draft.summary}
            disabled={!canManage}
            onChange={(e) => patch({ summary: e.target.value })}
          />
        </Field>
        <div className="sm:col-span-2">
          <MediaPickerField
            label="Card photo"
            value={
              draft.heroMediaId || draft.heroImageUrl
                ? { id: draft.heroMediaId ?? "", url: draft.heroImageUrl }
                : null
            }
            onChange={(asset: AdminMediaAsset | null) =>
              patch({
                heroMediaId: asset?.id ?? null,
                heroImageUrl: asset?.url ?? "",
              })
            }
          />
        </div>

        <SectionTitle
          title="Host"
          help="Shown on the details popup and on Recent Highlights cards."
        />
        <Field label="Host name">
          <Input
            value={draft.hostName}
            disabled={!canManage}
            onChange={(e) => patch({ hostName: e.target.value })}
          />
        </Field>
        <Field label="Host role / title">
          <Input
            value={draft.hostRole}
            disabled={!canManage}
            placeholder="Agile Coach, Empiric"
            onChange={(e) => patch({ hostRole: e.target.value })}
          />
        </Field>

        <SectionTitle
          title="Upcoming popup details"
          help="Shown when someone clicks View Details / Register on an upcoming meetup."
        />
        <Field label="Seats" hint="e.g. 40 seats · Limited">
          <Input
            value={draft.seatsLabel}
            disabled={!canManage}
            placeholder="40 seats · Limited"
            onChange={(e) => patch({ seatsLabel: e.target.value })}
          />
        </Field>
        <div className="hidden sm:block" />
        <Field
          label="Agenda"
          hint="One item per line"
          className="sm:col-span-2"
        >
          <Textarea
            value={draft.agendaText}
            disabled={!canManage}
            placeholder={
              "Welcome & networking\nTalk: Facilitation patterns\nOpen Q&A"
            }
            onChange={(e) => patch({ agendaText: e.target.value })}
          />
        </Field>
        <Field
          label="What to expect"
          hint="One item per line — shown in the popup"
          className="sm:col-span-2"
        >
          <Textarea
            value={draft.whatToExpectText}
            disabled={!canManage}
            placeholder={
              "Peer networking\nActionable takeaways\nLight refreshments"
            }
            onChange={(e) => patch({ whatToExpectText: e.target.value })}
          />
        </Field>
      </div>

      {canManage ? (
        <div className="flex flex-wrap items-center gap-2">
          <Button loading={saving} onClick={onSave}>
            {draft.id ? "Save meetup" : "Create meetup"}
          </Button>
          {draft.id && (draft.status !== "PUBLISHED" || draft.isCancelled) && onPublish ? (
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                patch({ isCancelled: false, cancelledAt: null, status: "PUBLISHED" });
                onPublish();
              }}
            >
              {draft.isCancelled ? "Un-cancel & Publish" : "Publish"}
            </Button>
          ) : null}
          {draft.id && !draft.isCancelled && onCancelMeetup ? (
            <Button
              type="button"
              variant="ghost"
              className="border border-rose-200 text-rose-600 hover:bg-rose-50"
              onClick={onCancelMeetup}
            >
              Cancel Meetup
            </Button>
          ) : null}
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
          {draft.id && onDelete ? (
            <button
              type="button"
              className="ml-auto inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
              onClick={onDelete}
            >
              <Trash2 className="size-4" /> Remove
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
