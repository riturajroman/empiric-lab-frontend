"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Plus, Trash2, UserCheck, UserX, X, GraduationCap } from "lucide-react";
import {
  adminUsers,
  adminCourses,
  adminCategories,
  type AdminUserRow,
  type AdminCourse,
  type AdminCategory,
} from "@/lib/admin-api";
import {
  Button,
  EmptyState,
  Field,
  Input,
  LoadingRow,
  PageHeader,
  Pagination,
  Select,
  Spinner,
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

type BatchOption = {
  id: string;
  label: string;
  dateRange?: string;
  timeRange?: string;
  modeLabel?: string;
};

function extractBatches(course?: AdminCourse | null): BatchOption[] {
  if (!course) return [];
  const contentJson = course.contentJson as Record<string, unknown> | undefined;
  const offer =
    contentJson && typeof contentJson.offer === "object"
      ? (contentJson.offer as Record<string, unknown>)
      : null;
  const offerBatches = Array.isArray(offer?.batches)
    ? (offer!.batches as Record<string, unknown>[])
    : [];

  if (offerBatches.length > 0) {
    return offerBatches.map((b, idx) => ({
      id: String(b.id || `batch-${idx + 1}`),
      label: [
        b.dateRange || b.startDate,
        b.timeRange,
        b.modeLabel || "Live Online",
      ]
        .filter(Boolean)
        .join(" • "),
      dateRange: typeof b.dateRange === "string" ? b.dateRange : undefined,
      timeRange: typeof b.timeRange === "string" ? b.timeRange : undefined,
      modeLabel: typeof b.modeLabel === "string" ? b.modeLabel : undefined,
    }));
  }

  if (Array.isArray(course.batches) && course.batches.length > 0) {
    return course.batches.map((b) => ({
      id: b.id,
      label: [
        b.startDate
          ? new Date(b.startDate).toLocaleDateString("en-IN", {
              dateStyle: "medium",
            })
          : null,
        b.mode || "Live Online",
        typeof b.seatsLeft === "number" ? `(${b.seatsLeft} seats left)` : null,
      ]
        .filter(Boolean)
        .join(" • "),
      dateRange: b.startDate
        ? new Date(b.startDate).toLocaleDateString("en-IN", {
            dateStyle: "medium",
          })
        : undefined,
      modeLabel: b.mode ?? undefined,
    }));
  }

  return [];
}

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
  const [role, setRole] = useState<
    "ALL" | "USER" | "VIEW_ADMIN" | "SUPER_ADMIN"
  >("ALL");
  const [actingId, setActingId] = useState<string | null>(null);
  const [confirmKind, setConfirmKind] = useState<"toggle" | "delete">("toggle");
  const [reloadTick, setReloadTick] = useState(0);
  const confirmDialog = useConfirm();
  const pageSize = 20;

  // Create User Modal State
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [courses, setCourses] = useState<AdminCourse[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    jobTitle: "",
    categoryId: "",
    courseId: "",
    batchId: "",
  });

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
  }, [page, search, status, role, reloadTick]);

  async function openCreateModal() {
    setForm({
      name: "",
      email: "",
      phone: "",
      company: "",
      jobTitle: "",
      categoryId: "",
      courseId: "",
      batchId: "",
    });
    setCreateOpen(true);

    if (categories.length === 0) {
      setLoadingCategories(true);
      try {
        const res = await adminCategories.list({ pageSize: 100 });
        setCategories(
          res.items.filter(
            (cat) => cat.status === "PUBLISHED" && !cat.deletedAt,
          ),
        );
      } catch (err) {
        toast.error(errorMessage(err, "Could not load category list."));
      } finally {
        setLoadingCategories(false);
      }
    }

    if (courses.length === 0) {
      setLoadingCourses(true);
      try {
        const res = await adminCourses.list({ pageSize: 100 });
        setCourses(
          res.items.filter((c) => c.status === "PUBLISHED" && !c.deletedAt),
        );
      } catch (err) {
        toast.error(errorMessage(err, "Could not load course list."));
      } finally {
        setLoadingCourses(false);
      }
    }
  }

  const filteredCourses = form.categoryId
    ? courses.filter((c) => c.categoryId === form.categoryId)
    : [];
  const selectedCourse = courses.find((c) => c.id === form.courseId);
  const availableBatches = extractBatches(selectedCourse);

  async function handleCreateUser(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      toast.error("Name and email are required.");
      return;
    }
    setCreating(true);
    try {
      await adminUsers.create({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        company: form.company.trim() || undefined,
        jobTitle: form.jobTitle.trim() || undefined,
        courseId: form.courseId || undefined,
        batchId: form.batchId || undefined,
      });
      toast.success(
        "User created & enrolled successfully! A verification email has been sent to the user.",
      );
      setCreateOpen(false);
      setReloadTick((t) => t + 1);
    } catch (err) {
      toast.error(errorMessage(err, "Failed to create user."));
    } finally {
      setCreating(false);
    }
  }

  function toggleActive(row: AdminUserRow) {
    setConfirmKind("toggle");
    confirmDialog.ask(async () => {
      setActingId(row.id);
      try {
        const updated = row.deletedAt
          ? await adminUsers.reactivate(row.id)
          : await adminUsers.deactivate(row.id);
        setItems((prev) => prev.map((r) => (r.id === row.id ? updated : r)));
        toast.success(
          row.deletedAt ? "User reactivated." : "User deactivated.",
        );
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
        actions={
          canManage ? (
            <Button onClick={openCreateModal}>
              <Plus className="size-4" /> Create User
            </Button>
          ) : null
        }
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
                <Td className="font-semibold text-slate-900">
                  {row.name || "—"}
                </Td>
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
                      row.deletedAt
                        ? "bg-slate-100 text-slate-500"
                        : "bg-green-100 text-green-700"
                    }`}
                  >
                    {row.deletedAt ? "Deactivated" : "Active"}
                  </span>
                </Td>
                {canManage ? (
                  <Td className="text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button
                        variant="ghost"
                        loading={actingId === row.id}
                        onClick={() => toggleActive(row)}
                      >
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
                        title={
                          row.id === user?.id
                            ? "You cannot delete your own account"
                            : "Permanently delete"
                        }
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

      <Pagination
        page={page}
        pageSize={pageSize}
        total={total}
        onPageChange={setPage}
      />

      {/* Create User Modal */}
      {createOpen
        ? createPortal(
            <div
              className="fixed inset-0 z-200 flex items-center justify-center p-4 overflow-y-auto"
              role="presentation"
            >
              <button
                type="button"
                aria-label="Close dialog backdrop"
                className="fixed inset-0 cursor-pointer bg-slate-900/50"
                onClick={() => setCreateOpen(false)}
              />
              <div
                role="dialog"
                aria-modal="true"
                className="relative z-10 my-8 w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
              >
                <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex size-9 items-center justify-center rounded-full bg-primary-700/10 text-primary-700">
                      <GraduationCap className="size-5" strokeWidth={2} />
                    </span>
                    <div>
                      <h3 className="font-heading text-base font-bold text-slate-900">
                        Create User & Assign Course
                      </h3>
                      <p className="text-xs text-slate-500">
                        Create a learner account and assign a course batch
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    onClick={() => setCreateOpen(false)}
                    aria-label="Close"
                  >
                    <X className="size-4" />
                  </Button>
                </div>

                <form
                  className="mt-4 flex flex-col gap-4"
                  onSubmit={handleCreateUser}
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Field label="Full Name" required className="sm:col-span-1">
                      <Input
                        required
                        value={form.name}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, name: e.target.value }))
                        }
                        placeholder="John Doe"
                      />
                    </Field>

                    <Field
                      label="Email Address"
                      required
                      className="sm:col-span-1"
                    >
                      <Input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, email: e.target.value }))
                        }
                        placeholder="learner@company.com"
                      />
                    </Field>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Field label="Phone Number" className="sm:col-span-1">
                      <Input
                        type="tel"
                        value={form.phone}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, phone: e.target.value }))
                        }
                        placeholder="+91 98765 43210"
                      />
                    </Field>

                    <Field label="Company" className="sm:col-span-1">
                      <Input
                        value={form.company}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, company: e.target.value }))
                        }
                        placeholder="Company Name"
                      />
                    </Field>
                  </div>

                  <Field label="Job Title">
                    <Input
                      value={form.jobTitle}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, jobTitle: e.target.value }))
                      }
                      placeholder="e.g. Senior Software Engineer"
                    />
                  </Field>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <h4 className="font-heading text-xs font-bold text-slate-900 uppercase tracking-wide">
                      Course & Batch Assignment
                    </h4>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Select a category, course, and scheduled batch to assign
                      to this learner
                    </p>

                    <div className="mt-3 flex flex-col gap-3">
                      <Field label="Select Category" required>
                        {loadingCategories ? (
                          <div className="flex items-center gap-2 py-2 text-xs text-slate-500">
                            <Spinner /> Loading categories...
                          </div>
                        ) : (
                          <Select
                            value={form.categoryId}
                            onChange={(e) => {
                              const nextCatId = e.target.value;
                              setForm((p) => ({
                                ...p,
                                categoryId: nextCatId,
                                courseId: "",
                                batchId: "",
                              }));
                            }}
                            required
                          >
                            <option value="">-- Choose a category --</option>
                            {categories.map((cat) => (
                              <option key={cat.id} value={cat.id}>
                                {cat.name}
                              </option>
                            ))}
                          </Select>
                        )}
                      </Field>

                      <Field label="Select Course" required>
                        {!form.categoryId ? (
                          <Select
                            disabled
                            value=""
                            className="opacity-60 cursor-not-allowed bg-slate-100"
                          >
                            <option value="">
                              -- Select a category first --
                            </option>
                          </Select>
                        ) : loadingCourses ? (
                          <div className="flex items-center gap-2 py-2 text-xs text-slate-500">
                            <Spinner /> Loading course catalog...
                          </div>
                        ) : filteredCourses.length === 0 ? (
                          <div className="rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-800">
                            No published courses found in this category.
                          </div>
                        ) : (
                          <Select
                            value={form.courseId}
                            onChange={(e) => {
                              const nextCourseId = e.target.value;
                              const c = courses.find(
                                (item) => item.id === nextCourseId,
                              );
                              const batches = extractBatches(c);
                              setForm((p) => ({
                                ...p,
                                courseId: nextCourseId,
                                batchId:
                                  batches.length > 0 ? batches[0].id : "",
                              }));
                            }}
                            required
                          >
                            <option value="">-- Choose a course --</option>
                            {filteredCourses.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.title}
                              </option>
                            ))}
                          </Select>
                        )}
                      </Field>

                      <Field label="Select Batch" required>
                        {!form.courseId ? (
                          <Select
                            disabled
                            value=""
                            className="opacity-60 cursor-not-allowed bg-slate-100"
                          >
                            <option value="">
                              -- Select a course first --
                            </option>
                          </Select>
                        ) : availableBatches.length === 0 ? (
                          <p className="text-xs text-amber-600 bg-amber-50 p-2.5 rounded-lg border border-amber-200">
                            No batches configured for this course yet.
                          </p>
                        ) : (
                          <Select
                            value={form.batchId}
                            onChange={(e) =>
                              setForm((p) => ({
                                ...p,
                                batchId: e.target.value,
                              }))
                            }
                            required
                          >
                            <option value="">-- Choose a batch --</option>
                            {availableBatches.map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.label}
                              </option>
                            ))}
                          </Select>
                        )}
                      </Field>
                    </div>
                  </div>

                  <div className="rounded-lg bg-blue-50/80 border border-blue-200 p-3 text-xs text-blue-900 leading-relaxed">
                    <strong>Note:</strong> Email verification is mandatory. An
                    invitation email with a verification link will be sent to
                    the user. Once verified, the assigned course and batch will
                    be available on their dashboard.
                  </div>

                  <div className="mt-2 flex justify-end gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => setCreateOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" loading={creating}>
                      Create & Assign Course
                    </Button>
                  </div>
                </form>
              </div>
            </div>,
            document.body,
          )
        : null}

      <ConfirmDialog
        open={confirmDialog.open}
        title={
          confirmKind === "delete"
            ? "Permanently delete this user?"
            : "Change user access?"
        }
        description={
          confirmKind === "delete"
            ? "This cannot be undone. The account, its orders, enrollments, and certificates will be removed."
            : "Deactivated users can no longer sign in, but their orders, enrollments, and certificates are preserved."
        }
        confirmLabel={
          confirmKind === "delete" ? "Delete permanently" : "Confirm"
        }
        destructive={confirmKind === "delete"}
        loading={confirmDialog.loading}
        onConfirm={confirmDialog.confirm}
        onCancel={confirmDialog.cancel}
      />
    </div>
  );
}
