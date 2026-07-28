"use client";

import { useEffect, useState } from "react";
import { adminAuditLogs, type AdminAuditLog } from "@/lib/admin-api";
import { EmptyState, LoadingRow, PageHeader, Pagination, Table, Td, Th, Thead, Tr } from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";

export default function AdminAuditLogsPage() {
  const toast = useToast();
  const [items, setItems] = useState<AdminAuditLog[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const pageSize = 25;

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await adminAuditLogs.list({ page, pageSize });
        if (cancelled) return;
        setItems(res.items);
        setTotal(res.total);
      } catch (err) {
        if (!cancelled) toast.error(errorMessage(err, "Could not load audit logs."));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  return (
    <div>
      <PageHeader title="Audit Logs" description="An immutable record of every mutation across the admin panel." />

      <Table>
        <Thead>
          <tr>
            <Th>Action</Th>
            <Th>Entity</Th>
            <Th>Actor</Th>
            <Th>IP</Th>
            <Th>When</Th>
          </tr>
        </Thead>
        <tbody>
          {loading ? (
            <LoadingRow colSpan={5} />
          ) : items.length === 0 ? (
            <tr>
              <td colSpan={5}>
                <EmptyState message="No audit log entries yet." />
              </td>
            </tr>
          ) : (
            items.map((log) => (
              <Tr key={log.id}>
                <Td className="font-semibold text-slate-900">{log.action}</Td>
                <Td className="text-slate-600">
                  {log.entityType}
                  {log.entityId ? <span className="text-slate-400"> · {log.entityId.slice(0, 8)}</span> : null}
                </Td>
                <Td className="text-slate-600">{log.actorEmail ?? log.actorId}</Td>
                <Td className="text-xs text-slate-400">{log.ip ?? "—"}</Td>
                <Td className="whitespace-nowrap text-xs text-slate-500">{new Date(log.createdAt).toLocaleString()}</Td>
              </Tr>
            ))
          )}
        </tbody>
      </Table>

      <Pagination page={page} pageSize={pageSize} total={total} onPageChange={setPage} />
    </div>
  );
}
