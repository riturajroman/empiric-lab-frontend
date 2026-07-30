"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { CheckCircle2, Eye, RotateCcw, Trash2, X } from "lucide-react";
import { adminLeads, type AdminLead } from "@/lib/admin-api";
import { Button, EmptyState, LoadingRow, PageHeader, Pagination, Select, Table, Td, Th, Thead, Tr } from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { useConfirm, ConfirmDialog } from "@/components/admin/ConfirmDialog";

const SOURCES = [
  "COURSE_INQUIRY",
  "CONTACT",
  "BLOG_QUERY",
  "NEWSLETTER",
  "WEBINAR_REGISTRATION",
  "INTERVIEW_ADVISOR",
  "MEETUP_REGISTRATION",
  "BROCHURE_DOWNLOAD",
];

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

function formatSource(source: string) {
  return String(source).replaceAll("_", " ");
}

function formatValue(value: unknown): string {
  if (value == null || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "object") return JSON.stringify(value, null, 2);
  return String(value);
}

function DetailRow({ label, value, mono = false }: { label: string; value: ReactNode; mono?: boolean }) {
  return (
    <div className="grid grid-cols-1 gap-1 border-b border-slate-100 py-3 sm:grid-cols-[140px_1fr] sm:gap-4">
      <dt className="text-xs font-semibold tracking-wide text-slate-500 uppercase">{label}</dt>
      <dd className={`text-sm text-slate-900 break-words whitespace-pre-wrap ${mono ? "font-mono text-xs" : ""}`}>{value}</dd>
    </div>
  );
}

function LeadDetailModal({
  lead,
  loading,
  canManage,
  acting,
  onClose,
  onToggleHandled,
  onDelete,
}: {
  lead: AdminLead | null;
  loading: boolean;
  canManage: boolean;
  acting: boolean;
  onClose: () => void;
  onToggleHandled: () => void;
  onDelete: () => void;
}) {
  const isClient = useIsClient();
  if (!isClient) return null;

  const payload =
    lead?.payloadJson && typeof lead.payloadJson === "object" && !Array.isArray(lead.payloadJson)
      ? (lead.payloadJson as Record<string, unknown>)
      : null;

  return createPortal(
    <div className="fixed inset-0 z-[150] flex items-end justify-center p-0 sm:items-center sm:p-4" role="presentation">
      <button type="button" aria-label="Close" className="absolute inset-0 cursor-pointer bg-slate-900/50" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="lead-detail-title"
        className="relative z-10 flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-xl sm:rounded-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 id="lead-detail-title" className="font-heading text-lg font-bold text-slate-900">
              Lead details
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              {lead ? formatSource(String(lead.source)) : "Loading…"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-2">
          {loading || !lead ? (
            <p className="py-10 text-center text-sm text-slate-500">Loading lead…</p>
          ) : (
            <dl>
              <DetailRow label="Name" value={formatValue(lead.name)} />
              <DetailRow label="Email" value={lead.email ? <a href={`mailto:${lead.email}`} className="text-primary-700 hover:underline">{lead.email}</a> : "—"} />
              <DetailRow label="Phone" value={lead.phone ? <a href={`tel:${lead.phone}`} className="text-primary-700 hover:underline">{lead.phone}</a> : "—"} />
              <DetailRow label="Source" value={formatSource(String(lead.source))} />
              <DetailRow label="Message" value={formatValue(lead.message)} />
              <DetailRow
                label="Status"
                value={
                  <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${lead.handledAt ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
                    {lead.handledAt ? `Handled · ${new Date(lead.handledAt).toLocaleString()}` : "Unhandled"}
                  </span>
                }
              />
              <DetailRow label="Received" value={new Date(lead.createdAt).toLocaleString()} />
              <DetailRow label="Updated" value={lead.updatedAt ? new Date(String(lead.updatedAt)).toLocaleString() : "—"} />
              <DetailRow label="Lead ID" value={lead.id} mono />
              <DetailRow label="Related type" value={formatValue(lead.relatedEntityType)} />
              <DetailRow label="Related ID" value={formatValue(lead.relatedEntityId)} mono />

              {payload ? (
                <>
                  <div className="pt-4 pb-1">
                    <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Form payload</p>
                  </div>
                  {Object.entries(payload).map(([key, value]) => (
                    <DetailRow
                      key={key}
                      label={key}
                      value={typeof value === "object" ? formatValue(value) : formatValue(value)}
                      mono={typeof value === "object"}
                    />
                  ))}
                </>
              ) : null}

              {lead.payloadJson != null && !payload ? (
                <DetailRow label="Raw payload" value={formatValue(lead.payloadJson)} mono />
              ) : null}
            </dl>
          )}
        </div>

        {lead && canManage ? (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3">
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
  const [actingId, setActingId] = useState<string | null>(null);

  const [viewOpen, setViewOpen] = useState(false);
  const [viewLoading, setViewLoading] = useState(false);
  const [selected, setSelected] = useState<AdminLead | null>(null);

  const pageSize = 20;

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await adminLeads.list({
          page,
          pageSize,
          source: source || undefined,
          handled: handled === "all" ? undefined : handled === "true",
        });
        if (cancelled) return;
        setItems(res.items);
        setTotal(res.total);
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
  }, [page, source, handled]);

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
    confirmDialog.ask(async () => {
      setActingId(lead.id);
      try {
        await adminLeads.remove(lead.id);
        setItems((prev) => prev.filter((l) => l.id !== lead.id));
        setTotal((t) => Math.max(0, t - 1));
        setViewOpen(false);
        setSelected(null);
        toast.success("Lead deleted.");
      } catch (err) {
        toast.error(errorMessage(err, "Could not delete lead."));
      } finally {
        setActingId(null);
      }
    });
  }

  return (
    <div>
      <PageHeader title="Leads" description="Every submission from contact and lead-capture forms across the site." />

      <div className="mb-4 flex flex-wrap gap-3">
        <Select
          value={source}
          onChange={(e) => {
            setSource(e.target.value);
            setPage(1);
          }}
          className="w-auto"
        >
          <option value="">All sources</option>
          {SOURCES.map((s) => (
            <option key={s} value={s}>
              {formatSource(s)}
            </option>
          ))}
        </Select>
        <Select
          value={handled}
          onChange={(e) => {
            setHandled(e.target.value as "all" | "true" | "false");
            setPage(1);
          }}
          className="w-auto"
        >
          <option value="all">All statuses</option>
          <option value="false">Unhandled</option>
          <option value="true">Handled</option>
        </Select>
      </div>

      <Table>
        <Thead>
          <tr>
            <Th>Name / Contact</Th>
            <Th>Source</Th>
            <Th>Message</Th>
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
                <EmptyState message="No leads match these filters." />
              </td>
            </tr>
          ) : (
            items.map((lead) => (
              <Tr key={lead.id}>
                <Td>
                  <p className="font-semibold text-slate-900">{lead.name || "—"}</p>
                  <p className="text-xs text-slate-500">{lead.email || lead.phone || ""}</p>
                </Td>
                <Td className="text-xs font-medium text-slate-600">{formatSource(String(lead.source))}</Td>
                <Td className="max-w-xs truncate text-slate-600">{lead.message || "—"}</Td>
                <Td className="whitespace-nowrap text-xs text-slate-500">{new Date(lead.createdAt).toLocaleString()}</Td>
                <Td>
                  <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${lead.handledAt ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
                    {lead.handledAt ? "Handled" : "Unhandled"}
                  </span>
                </Td>
                <Td>
                  <div className="flex flex-wrap items-center justify-end gap-1">
                    <Button variant="ghost" onClick={() => openLead(lead)} aria-label="View lead">
                      <Eye className="size-3.5" /> View
                    </Button>
                    {canManage ? (
                      <>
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
                        <Button
                          variant="ghost"
                          className="text-red-600 hover:bg-red-50 hover:text-red-700"
                          loading={actingId === lead.id}
                          onClick={() => confirmDelete(lead)}
                          aria-label="Delete lead"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </>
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
        />
      ) : null}

      <ConfirmDialog
        open={confirmDialog.open}
        title="Delete this lead?"
        description="This removes the lead from the admin list. This action is for Super Admins only and cannot be undone from the UI."
        confirmLabel="Delete lead"
        destructive
        loading={confirmDialog.loading}
        onConfirm={confirmDialog.confirm}
        onCancel={confirmDialog.cancel}
      />
    </div>
  );
}
