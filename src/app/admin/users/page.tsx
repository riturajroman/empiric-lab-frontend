"use client";

import { useEffect, useState } from "react";
import { Trash2, UserCheck, UserX } from "lucide-react";
import { adminUsers, type AdminUserRow } from "@/lib/admin-api";
import {
  Button,
  EmptyState,
  Input,
  LoadingRow,
  PageHeader,
  Pagination,
  Select,
  Table,
  Td,
  Th,
  Thead,
  Tr,
} from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { useConfirm, ConfirmDialog } from "@/components/admin/ConfirmDialog";

const ROLE_LABEL: Record<AdminUserRow["role"], string> = {
  SUPER_ADMIN: "Super Admin",
  VIEW_ADMIN: "View Admin",
  USER: "User",
};

export default function AdminUsersPage() {
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";
  const [items, setItems] = useState<AdminUserRow[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | "active" | "deactivated">("all");
  const [role, setRole] = useState<"ALL" | "USER" | "VIEW_ADMIN" | "SUPER_ADMIN">("ALL");
  const [actingId, setActingId] = useState<string | null>(null);
  const [confirmKind, setConfirmKind] = useState<"toggle" | "delete">("toggle");
  const confirmDialog = useConfirm();
  const pageSize = 20;

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await adminUsers.list({
          page,
          pageSize,
          search: search || undefined,
          status,
          role,
        });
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
  }, [page, search, status, role]);

  function toggleActive(row: AdminUserRow) {
    setConfirmKind("toggle");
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

  function permanentlyDelete(row: AdminUserRow) {
    setConfirmKind("delete");
    confirmDialog.ask(async () => {
      setActingId(row.id);
      try {
        await adminUsers.permanentlyDelete(row.id);
        setItems((prev) => prev.filter((r) => r.id !== row.id));
        setTotal((t) => Math.max(0, t - 1));
        toast.success("User permanently deleted.");
      } catch (err) {
        toast.error(errorMessage(err));
      } finally {
        setActingId(null);
      }
    });
  }

  return (
    <div>
      <PageHeader
        title="Users"
        description="All accounts on the platform — learners and admins. Deactivate to block sign-in; permanently delete only when there is no purchase history."
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <Input
          className="w-full sm:min-w-48 sm:flex-1 sm:max-w-xs"
          placeholder="Search by name or email…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <Select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as typeof status);
            setPage(1);
          }}
          className="w-full sm:w-48"
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="deactivated">Deactivated</option>
        </Select>
        <Select
          value={role}
          onChange={(e) => {
            setRole(e.target.value as typeof role);
            setPage(1);
          }}
          className="w-full sm:w-48"
        >
          <option value="ALL">All roles</option>
          <option value="USER">Users</option>
          <option value="VIEW_ADMIN">View Admins</option>
          <option value="SUPER_ADMIN">Super Admins</option>
        </Select>
      </div>

      <Table>
        <Thead>
          <tr>
            <Th>Name</Th>
            <Th>Email</Th>
            <Th>Role</Th>
            <Th>Joined</Th>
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
                <EmptyState message="No users found." />
              </td>
            </tr>
          ) : (
            items.map((row) => (
              <Tr key={row.id}>
                <Td className="font-semibold text-slate-900">{row.name || "—"}</Td>
                <Td className="text-slate-600">{row.email}</Td>
                <Td>
                  <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                    {ROLE_LABEL[row.role] ?? row.role}
                  </span>
                </Td>
                <Td className="whitespace-nowrap text-xs text-slate-500">
                  {new Date(row.createdAt).toLocaleDateString()}
                </Td>
                <Td>
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      row.deletedAt ? "bg-slate-100 text-slate-500" : "bg-green-100 text-green-700"
                    }`}
                  >
                    {row.deletedAt ? "Deactivated" : "Active"}
                  </span>
                </Td>
                {canManage ? (
                  <Td className="text-right">
                    <div className="inline-flex items-center gap-1">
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
                      <Button
                        variant="ghost"
                        className="text-red-600 hover:bg-red-50 hover:text-red-700"
                        loading={actingId === row.id}
                        onClick={() => permanentlyDelete(row)}
                        disabled={row.id === user?.id}
                        title={row.id === user?.id ? "You cannot delete your own account" : "Permanently delete"}
                      >
                        <Trash2 className="size-3.5" /> Delete
                      </Button>
                    </div>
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
        title={confirmKind === "delete" ? "Permanently delete this user?" : "Change user access?"}
        description={
          confirmKind === "delete"
            ? "This cannot be undone. Accounts with orders, enrollments, or certificates cannot be permanently deleted — deactivate them instead."
            : "Deactivated users can no longer sign in, but their orders, enrollments, and certificates are preserved."
        }
        confirmLabel={confirmKind === "delete" ? "Delete permanently" : "Confirm"}
        destructive={confirmKind === "delete"}
        loading={confirmDialog.loading}
        onConfirm={confirmDialog.confirm}
        onCancel={confirmDialog.cancel}
      />
    </div>
  );
}
