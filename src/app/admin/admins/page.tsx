"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Plus, ShieldOff, UserX, Laptop, X, Trash2, Star } from "lucide-react";
import { adminAdmins, type AdminUserRow, type AdminSession } from "@/lib/admin-api";
import { Button, Card, EmptyState, Field, Input, PageHeader, Select, Spinner, Table, Td, Th, Thead, Tr } from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { useConfirm, ConfirmDialog } from "@/components/admin/ConfirmDialog";

export default function AdminAdminsPage() {
  const toast = useToast();
  const { user } = useAdminAuth();
  const isDefaultAdmin = Boolean(user?.isDefaultAdmin);
  const [items, setItems] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<{ name: string; email: string; role: "SUPER_ADMIN" | "VIEW_ADMIN" }>({
    name: "",
    email: "",
    role: "VIEW_ADMIN",
  });
  const [actingId, setActingId] = useState<string | null>(null);
  const confirmDialog = useConfirm();

  // Super Admin viewing/force-revoking another admin's active sessions (Section 13 security-hardening).
  const [sessionsFor, setSessionsFor] = useState<AdminUserRow | null>(null);
  const [sessions, setSessions] = useState<AdminSession[] | null>(null);
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const [revokingAllSessions, setRevokingAllSessions] = useState(false);

  async function openSessions(row: AdminUserRow) {
    setSessionsFor(row);
    setSessions(null);
    setSessionsLoading(true);
    try {
      setSessions(await adminAdmins.sessions(row.id));
    } catch (err) {
      toast.error(errorMessage(err, "Could not load sessions."));
    } finally {
      setSessionsLoading(false);
    }
  }

  async function handleRevokeAllSessions() {
    if (!sessionsFor) return;
    setRevokingAllSessions(true);
    try {
      await adminAdmins.revokeSessions(sessionsFor.id);
      toast.success(`All sessions for ${sessionsFor.name || sessionsFor.email} revoked.`);
      setSessions([]);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setRevokingAllSessions(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!isDefaultAdmin) return;
      try {
        const admins = await adminAdmins.list();
        if (!cancelled) setItems(admins);
      } catch (err) {
        if (!cancelled) toast.error(errorMessage(err, "Could not load admins."));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDefaultAdmin]);

  if (!isDefaultAdmin) {
    return (
      <div>
        <PageHeader title="Admins" />
        <Card>
          <p className="text-sm text-slate-600">Only a default admin can view or manage admin accounts.</p>
        </Card>
      </div>
    );
  }

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setCreating(true);
    try {
      const admin = await adminAdmins.create(form);
      setItems((prev) => [admin, ...prev]);
      setForm({ name: "", email: "", role: "VIEW_ADMIN" });
      toast.success("Invite sent. They must open the verify-admin link from their email.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setCreating(false);
    }
  }

  async function handleRoleChange(row: AdminUserRow, role: "SUPER_ADMIN" | "VIEW_ADMIN") {
    setActingId(row.id);
    try {
      const updated = await adminAdmins.updateRole(row.id, role);
      setItems((prev) => prev.map((r) => (r.id === row.id ? updated : r)));
      toast.success("Role updated.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setActingId(null);
    }
  }

  async function handleDefaultToggle(row: AdminUserRow) {
    setActingId(row.id);
    try {
      const updated = await adminAdmins.setDefault(row.id, !row.isDefaultAdmin);
      setItems((prev) => prev.map((r) => (r.id === row.id ? updated : r)));
      toast.success(updated.isDefaultAdmin ? "Marked as default admin." : "Default access removed.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setActingId(null);
    }
  }

  function handleDelete(row: AdminUserRow) {
    confirmDialog.ask(async () => {
      setActingId(row.id);
      try {
        await adminAdmins.remove(row.id);
        setItems((prev) => prev.filter((r) => r.id !== row.id));
        toast.success("Admin deleted.");
      } catch (err) {
        toast.error(errorMessage(err));
      } finally {
        setActingId(null);
      }
    });
  }

  function handleRevoke(row: AdminUserRow) {
    confirmDialog.ask(async () => {
      setActingId(row.id);
      try {
        await adminAdmins.revoke(row.id);
        setItems((prev) => prev.filter((r) => r.id !== row.id));
        toast.success("Admin access revoked — account demoted to a regular user.");
      } catch (err) {
        toast.error(errorMessage(err));
      } finally {
        setActingId(null);
      }
    });
  }

  function handleDeactivate(row: AdminUserRow) {
    confirmDialog.ask(async () => {
      setActingId(row.id);
      try {
        const updated = await adminAdmins.deactivate(row.id);
        setItems((prev) => prev.map((r) => (r.id === row.id ? updated : r)));
        toast.success("Admin account deactivated — all sessions revoked.");
      } catch (err) {
        toast.error(errorMessage(err));
      } finally {
        setActingId(null);
      }
    });
  }

  return (
    <div>
      <PageHeader title="Admins" description="Default admins can add, delete, and promote other admins. New admins verify a portal link, then receive a temporary password." />

      <Card className="mb-6">
        <h2 className="font-heading text-sm font-bold text-slate-900">Add an admin</h2>
        <form className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_auto_auto]" onSubmit={handleCreate}>
          <Field label="Name" className="sm:col-span-1">
            <Input required value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} placeholder="Full name" />
          </Field>
          <Field label="Email" className="sm:col-span-1">
            <Input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              placeholder="admin@empiriclab.in"
            />
          </Field>
          <Field label="Role">
            <Select value={form.role} onChange={(e) => setForm((p) => ({ ...p, role: e.target.value as "SUPER_ADMIN" | "VIEW_ADMIN" }))}>
              <option value="VIEW_ADMIN">View Admin</option>
              <option value="SUPER_ADMIN">Super Admin</option>
            </Select>
          </Field>
          <div className="flex items-end">
            <Button type="submit" loading={creating} className="w-full">
              <Plus className="size-4" /> Add
            </Button>
          </div>
        </form>
      </Card>

      {loading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : (
        <Table>
          <Thead>
            <tr>
              <Th>Name</Th>
              <Th>Email</Th>
              <Th>Role</Th>
              <Th>Default</Th>
              <Th>Status</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </Thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={6}>
                  <EmptyState message="No admins yet." />
                </td>
              </tr>
            ) : (
              items.map((row) => (
                <Tr key={row.id}>
                  <Td className="font-semibold text-slate-900">{row.name || "—"}</Td>
                  <Td className="text-slate-600">{row.email}</Td>
                  <Td>
                    <Select
                      value={row.role}
                      disabled={actingId === row.id}
                      onChange={(e) => handleRoleChange(row, e.target.value as "SUPER_ADMIN" | "VIEW_ADMIN")}
                      className="h-9 w-auto"
                    >
                      <option value="VIEW_ADMIN">View Admin</option>
                      <option value="SUPER_ADMIN">Super Admin</option>
                    </Select>
                  </Td>
                  <Td>
                    {row.isDefaultAdmin ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary-700/10 px-2.5 py-0.5 text-xs font-semibold text-primary-700">
                        <Star className="size-3" /> Default
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </Td>
                  <Td>
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${row.deletedAt ? "bg-slate-100 text-slate-500" : "bg-green-100 text-green-700"}`}>
                      {row.deletedAt ? "Deactivated" : "Active"}
                    </span>
                  </Td>
                  <Td className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        loading={actingId === row.id}
                        disabled={row.id === user?.id}
                        onClick={() => handleDefaultToggle(row)}
                        title={row.isDefaultAdmin ? "Remove default access" : "Make default admin"}
                      >
                        <Star className="size-3.5" /> {row.isDefaultAdmin ? "Unset default" : "Make default"}
                      </Button>
                      <Button variant="ghost" onClick={() => openSessions(row)} title="View active sessions">
                        <Laptop className="size-3.5" /> Sessions
                      </Button>
                      <Button variant="ghost" loading={actingId === row.id} onClick={() => handleRevoke(row)} title="Demote to regular user">
                        <ShieldOff className="size-3.5" /> Revoke
                      </Button>
                      <Button variant="ghost" loading={actingId === row.id} onClick={() => handleDeactivate(row)} title="Deactivate account">
                        <UserX className="size-3.5" /> Deactivate
                      </Button>
                      <Button
                        variant="ghost"
                        loading={actingId === row.id}
                        disabled={row.id === user?.id}
                        onClick={() => handleDelete(row)}
                        title="Permanently delete"
                      >
                        <Trash2 className="size-3.5" /> Delete
                      </Button>
                    </div>
                  </Td>
                </Tr>
              ))
            )}
          </tbody>
        </Table>
      )}

      <ConfirmDialog
        open={confirmDialog.open}
        title="Are you sure?"
        description="This action affects the admin's access immediately and revokes all their active sessions."
        confirmLabel="Confirm"
        loading={confirmDialog.loading}
        onConfirm={confirmDialog.confirm}
        onCancel={confirmDialog.cancel}
      />

      {sessionsFor
        ? createPortal(
            <div className="fixed inset-0 z-150 flex items-center justify-center p-4" role="presentation">
              <button
                type="button"
                aria-label="Close sessions dialog backdrop"
                className="absolute inset-0 cursor-pointer bg-slate-900/50"
                onClick={() => setSessionsFor(null)}
              />
              <div role="dialog" aria-modal="true" className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-heading text-base font-bold text-slate-900">Active sessions</h3>
                    <p className="mt-0.5 text-sm text-slate-500">{sessionsFor.name || sessionsFor.email}</p>
                  </div>
                  <Button variant="ghost" onClick={() => setSessionsFor(null)} aria-label="Close">
                    <X className="size-4" />
                  </Button>
                </div>

                <div className="mt-4 max-h-72 overflow-y-auto">
                  {sessionsLoading ? (
                    <div className="flex justify-center py-8">
                      <Spinner />
                    </div>
                  ) : !sessions || sessions.length === 0 ? (
                    <EmptyState message="No active sessions." />
                  ) : (
                    <ul className="divide-y divide-slate-100">
                      {sessions.map((s) => (
                        <li key={s.id} className="flex items-center gap-3 py-2.5">
                          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                            <Laptop className="size-4" strokeWidth={2} />
                          </span>
                          <div>
                            <p className="max-w-xs truncate text-sm font-medium text-slate-900">{s.userAgent || "Unknown device"}</p>
                            <p className="text-xs text-slate-500">
                              {s.ip ?? "Unknown IP"} · Signed in {new Date(s.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="mt-5 flex justify-end gap-2">
                  <Button variant="secondary" onClick={() => setSessionsFor(null)}>
                    Close
                  </Button>
                  <Button
                    variant="danger"
                    loading={revokingAllSessions}
                    disabled={!sessions || sessions.length === 0}
                    onClick={handleRevokeAllSessions}
                  >
                    Sign out everywhere
                  </Button>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
