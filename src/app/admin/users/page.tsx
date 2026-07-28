"use client";

import { useEffect, useState } from "react";
import { UserX, UserCheck } from "lucide-react";
import { adminUsers, type AdminUserRow } from "@/lib/admin-api";
import { Button, EmptyState, Input, LoadingRow, PageHeader, Pagination, Table, Td, Th, Thead, Tr } from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { useConfirm, ConfirmDialog } from "@/components/admin/ConfirmDialog";

export default function AdminUsersPage() {
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";
  const [items, setItems] = useState<AdminUserRow[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [actingId, setActingId] = useState<string | null>(null);
  const confirmDialog = useConfirm();
  const pageSize = 20;

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await adminUsers.list({ page, pageSize, search: search || undefined });
        if (cancelled) return;
        setItems(res.items);
        setTotal(res.total);
      } catch (err) {
        if (!cancelled) toast.error(errorMessage(err, "Could not load users."));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search]);

  function toggleActive(row: AdminUserRow) {
    confirmDialog.ask(async () => {
      setActingId(row.id);
      try {
        const updated = row.deletedAt ? await adminUsers.reactivate(row.id) : await adminUsers.deactivate(row.id);
        setItems((prev) => prev.map((r) => (r.id === row.id ? updated : r)));
        toast.success(row.deletedAt ? "User reactivated." : "User deactivated.");
      } catch (err) {
        toast.error(errorMessage(err));
      } finally {
        setActingId(null);
      }
    });
  }

  return (
    <div>
      <PageHeader title="Users" description="Learners registered on the site (role: USER)." />

      <div className="mb-4 max-w-xs">
        <Input
          placeholder="Search by name or email…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </div>

      <Table>
        <Thead>
          <tr>
            <Th>Name</Th>
            <Th>Email</Th>
            <Th>Joined</Th>
            <Th>Status</Th>
            {canManage ? <Th className="text-right">Actions</Th> : null}
          </tr>
        </Thead>
        <tbody>
          {loading ? (
            <LoadingRow colSpan={canManage ? 5 : 4} />
          ) : items.length === 0 ? (
            <tr>
              <td colSpan={canManage ? 5 : 4}>
                <EmptyState message="No users found." />
              </td>
            </tr>
          ) : (
            items.map((row) => (
              <Tr key={row.id}>
                <Td className="font-semibold text-slate-900">{row.name || "—"}</Td>
                <Td className="text-slate-600">{row.email}</Td>
                <Td className="whitespace-nowrap text-xs text-slate-500">{new Date(row.createdAt).toLocaleDateString()}</Td>
                <Td>
                  <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${row.deletedAt ? "bg-slate-100 text-slate-500" : "bg-green-100 text-green-700"}`}>
                    {row.deletedAt ? "Deactivated" : "Active"}
                  </span>
                </Td>
                {canManage ? (
                  <Td className="text-right">
                    <Button variant="ghost" loading={actingId === row.id} onClick={() => toggleActive(row)}>
                      {row.deletedAt ? (
                        <>
                          <UserCheck className="size-3.5" /> Reactivate
                        </>
                      ) : (
                        <>
                          <UserX className="size-3.5" /> Deactivate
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

      <ConfirmDialog
        open={confirmDialog.open}
        title="Change user access?"
        description="Deactivated users can no longer sign in, but their orders, enrollments, and certificates are preserved."
        confirmLabel="Confirm"
        destructive={false}
        loading={confirmDialog.loading}
        onConfirm={confirmDialog.confirm}
        onCancel={confirmDialog.cancel}
      />
    </div>
  );
}
