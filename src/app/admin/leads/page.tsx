"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, RotateCcw } from "lucide-react";
import { adminLeads, type AdminLead } from "@/lib/admin-api";
import { Button, EmptyState, LoadingRow, PageHeader, Pagination, Select, Table, Td, Th, Thead, Tr } from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";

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

export default function AdminLeadsPage() {
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";
  const [items, setItems] = useState<AdminLead[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState("");
  const [handled, setHandled] = useState<"all" | "true" | "false">("all");
  const [actingId, setActingId] = useState<string | null>(null);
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

  async function toggleHandled(lead: AdminLead) {
    setActingId(lead.id);
    try {
      const updated = lead.handledAt ? await adminLeads.markUnhandled(lead.id) : await adminLeads.markHandled(lead.id);
      setItems((prev) => prev.map((l) => (l.id === lead.id ? updated : l)));
      toast.success(lead.handledAt ? "Marked as unhandled." : "Marked as handled.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setActingId(null);
    }
  }

  return (
    <div>
      <PageHeader title="Leads" description="Every submission from the 8 lead-capture forms across the site." />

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
              {s.replaceAll("_", " ")}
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
            {canManage ? <Th className="text-right">Actions</Th> : null}
          </tr>
        </Thead>
        <tbody>
          {loading ? (
            <LoadingRow colSpan={canManage ? 6 : 5} />
          ) : items.length === 0 ? (
            <tr>
              <td colSpan={canManage ? 6 : 5}>
                <EmptyState message="No leads match these filters." />
              </td>
            </tr>
          ) : (
            items.map((lead) => (
              <Tr key={lead.id}>
                <Td>
                  <p className="font-semibold text-slate-900">{(lead.name as string) || "—"}</p>
                  <p className="text-xs text-slate-500">{(lead.email as string) || (lead.phone as string) || ""}</p>
                </Td>
                <Td className="text-xs font-medium text-slate-600">{String(lead.source).replaceAll("_", " ")}</Td>
                <Td className="max-w-xs truncate text-slate-600">{(lead.message as string) || "—"}</Td>
                <Td className="whitespace-nowrap text-xs text-slate-500">{new Date(lead.createdAt as string).toLocaleString()}</Td>
                <Td>
                  <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${lead.handledAt ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
                    {lead.handledAt ? "Handled" : "Unhandled"}
                  </span>
                </Td>
                {canManage ? (
                  <Td className="text-right">
                    <Button variant="ghost" loading={actingId === lead.id} onClick={() => toggleHandled(lead)}>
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
                  </Td>
                ) : null}
              </Tr>
            ))
          )}
        </tbody>
      </Table>

      <Pagination page={page} pageSize={pageSize} total={total} onPageChange={setPage} />
    </div>
  );
}
