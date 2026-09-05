"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  Plus,
  Trash2,
  UserCheck,
  UserX,
  X,
  GraduationCap,
  ArrowLeft,
  Mail,
  KeyRound,
  CheckCircle2,
  RotateCw,
} from "lucide-react";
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

type BatchPricingPreview = {
  unitPrice: number;
  originalPrice: number;
  earlyBirdActive: boolean;
  earlyBirdDiscount: number;
  subtotal: number;
  gstRate: number;
  taxAmount: number;
  totalAmount: number;
  currency: string;
};

function resolveBatchPricing(
  course?: AdminCourse | null,
  batchId?: string,
): BatchPricingPreview | null {
  if (!course) return null;
  const listingPrice = Number(course.price ?? 0) || 0;
  const contentJson = course.contentJson as Record<string, unknown> | undefined;
  const offer =
    contentJson && typeof contentJson.offer === "object"
      ? (contentJson.offer as Record<string, unknown>)
      : null;
  const offerBatches = Array.isArray(offer?.batches)
    ? (offer!.batches as Record<string, unknown>[])
    : [];

  let price = listingPrice;
  let originalPrice = listingPrice;
  let earlyBirdEndDate: string | null = null;
  let earlyBirdMaxUsers: number | null = null;

  if (batchId && offerBatches.length > 0) {
    const batch = offerBatches.find(
      (b) => b && (b.id === batchId || String(b.id) === batchId),
    );
    if (batch) {
      price =
        typeof batch.price === "number" && Number.isFinite(batch.price)
          ? batch.price
          : typeof batch.price === "string"
            ? Number(batch.price) || listingPrice
            : listingPrice;

      originalPrice =
        typeof batch.originalPrice === "number" &&
        Number.isFinite(batch.originalPrice)
          ? batch.originalPrice
          : typeof batch.originalPrice === "string"
            ? Number(batch.originalPrice) || price
            : price;

      earlyBirdEndDate =
        typeof batch.earlyBirdEndDate === "string"
          ? batch.earlyBirdEndDate
          : null;
      earlyBirdMaxUsers =
        typeof batch.earlyBirdMaxUsers === "number"
          ? batch.earlyBirdMaxUsers
          : typeof batch.earlyBirdMaxUsers === "string" &&
              batch.earlyBirdMaxUsers !== ""
            ? Number(batch.earlyBirdMaxUsers)
            : null;
    }
  }

  let isEarlyActive = false;
  if (
    Number.isFinite(price) &&
    Number.isFinite(originalPrice) &&
    price < originalPrice
  ) {
    isEarlyActive = true;
    if (
      earlyBirdMaxUsers !== undefined &&
      earlyBirdMaxUsers !== null &&
      earlyBirdMaxUsers <= 0
    ) {
      isEarlyActive = false;
    }
    if (earlyBirdEndDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const parts = earlyBirdEndDate.split("-").map(Number);
      if (parts.length === 3) {
        const end = new Date(parts[0], parts[1] - 1, parts[2]);
        end.setHours(23, 59, 59, 999);
        if (today.getTime() > end.getTime()) isEarlyActive = false;
      }
    }
  }

  const unitPrice = isEarlyActive ? price : originalPrice;
  const earlyBirdDiscount = isEarlyActive
    ? Math.max(0, originalPrice - unitPrice)
    : 0;
  const subtotal = unitPrice;
  const gstRate = 18;
  const taxAmount = Math.round((subtotal * gstRate) / 100);
  const totalAmount = subtotal + taxAmount;

  return {
    unitPrice,
    originalPrice,
    earlyBirdActive: isEarlyActive,
    earlyBirdDiscount,
    subtotal,
    gstRate,
    taxAmount,
    totalAmount,
    currency: "INR",
  };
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

  // Create / Assign User Modal State
  const [createOpen, setCreateOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "assign">("create");
  const [step, setStep] = useState<"details" | "otp">("details");
  const [sendingOtp, setSendingOtp] = useState(false);
  const [creating, setCreating] = useState(false);
  const [otp, setOtp] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [courses, setCourses] = useState<AdminCourse[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [priceType, setPriceType] = useState<"default" | "custom">("default");
  const [customPriceInput, setCustomPriceInput] = useState("");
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

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const interval = setInterval(() => {
      setResendCooldown((t) => Math.max(0, t - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [resendCooldown]);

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

  async function ensureOptionsLoaded() {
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

  async function openCreateModal() {
    setModalMode("create");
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
    setPriceType("default");
    setCustomPriceInput("");
    setOtp("");
    setStep("details");
    setResendCooldown(0);
    setCreateOpen(true);
    await ensureOptionsLoaded();
  }

  async function openAssignModal(row: AdminUserRow) {
    setModalMode("assign");
    setForm({
      name: row.name || "",
      email: row.email,
      phone: row.phone || "",
      company: row.company || "",
      jobTitle: row.jobTitle || "",
      categoryId: "",
      courseId: "",
      batchId: "",
    });
    setPriceType("default");
    setCustomPriceInput("");
    setOtp("");
    setStep("details");
    setResendCooldown(0);
    setCreateOpen(true);
    await ensureOptionsLoaded();
  }

  const filteredCourses = form.categoryId
    ? courses.filter((c) => c.categoryId === form.categoryId)
    : [];
  const selectedCourse = courses.find((c) => c.id === form.courseId);
  const availableBatches = extractBatches(selectedCourse);
  const defaultPricing = resolveBatchPricing(selectedCourse, form.batchId);

  // Calculate pricing for admin enrollment: 0% GST (GST removed for admin assignments)
  const isCustom = priceType === "custom";
  const customNum = customPriceInput !== "" ? Number(customPriceInput) : null;
  const standardPrice = defaultPricing?.originalPrice || defaultPricing?.unitPrice || 0;
  const effectiveUnitPrice = isCustom && customNum !== null && !isNaN(customNum)
    ? Math.max(0, customNum)
    : defaultPricing?.unitPrice ?? 0;
  const customDiscount = isCustom ? Math.max(0, standardPrice - effectiveUnitPrice) : 0;
  const earlyBirdDiscount = !isCustom ? (defaultPricing?.earlyBirdDiscount ?? 0) : 0;
  const totalDiscount = isCustom ? customDiscount : earlyBirdDiscount;

  const adminPricingSummary = selectedCourse ? {
    unitPrice: effectiveUnitPrice,
    standardPrice,
    isCustom,
    customDiscount,
    earlyBirdActive: !isCustom && (defaultPricing?.earlyBirdActive ?? false),
    earlyBirdDiscount,
    totalDiscount,
    subtotal: standardPrice,
    gstRate: 0,
    taxAmount: 0,
    totalAmount: effectiveUnitPrice,
    currency: "INR",
  } : null;

  async function executeAssignment(otpCode?: string) {
    setCreating(true);
    try {
      const customPricePayload =
        priceType === "custom" && customPriceInput !== ""
          ? Number(customPriceInput)
          : undefined;

      await adminUsers.create({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        company: form.company.trim() || undefined,
        jobTitle: form.jobTitle.trim() || undefined,
        courseId: form.courseId,
        batchId: form.batchId || undefined,
        customPrice: customPricePayload,
        otp: otpCode?.trim() || undefined,
      });
      toast.success(
        modalMode === "assign" || !otpCode
          ? "Course assigned & enrolled successfully! Invoice sent to the learner."
          : "User created & enrolled successfully! Enrolment confirmation and invoice sent to the learner.",
      );
      setCreateOpen(false);
      setReloadTick((t) => t + 1);
    } catch (err) {
      toast.error(errorMessage(err, "Failed to complete course assignment."));
    } finally {
      setCreating(false);
    }
  }

  async function handleFormSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      toast.error("Name and email are required.");
      return;
    }
    if (!form.courseId) {
      toast.error("Please select a course.");
      return;
    }

    if (
      priceType === "custom" &&
      (customPriceInput === "" ||
        isNaN(Number(customPriceInput)) ||
        Number(customPriceInput) < 0)
    ) {
      toast.error("Please enter a valid custom price (0 or greater).");
      return;
    }

    // If assigning directly from user row action, skip OTP entirely
    if (modalMode === "assign") {
      await executeAssignment();
      return;
    }

    // In create mode: check if user exists or send OTP for new user
    setSendingOtp(true);
    try {
      const res = await adminUsers.requestOtp({
        email: form.email.trim(),
        name: form.name.trim(),
      });

      if (res.exists) {
        // User already exists in the system: assign course directly without requiring OTP!
        if (res.user) {
          setForm((prev) => ({
            ...prev,
            name: res.user?.name || prev.name,
            phone: res.user?.phone || prev.phone,
            company: res.user?.company || prev.company,
            jobTitle: res.user?.jobTitle || prev.jobTitle,
          }));
        }
        await executeAssignment();
      } else {
        // New user: proceed to OTP verification
        setResendCooldown(res.resendCooldownSeconds || 60);
        setStep("otp");
        toast.success(`Verification code sent to ${form.email.trim()}`);
      }
    } catch (err) {
      toast.error(errorMessage(err, "Failed to process request."));
    } finally {
      setSendingOtp(false);
    }
  }

  async function handleResendOtp() {
    if (resendCooldown > 0 || sendingOtp) return;
    setSendingOtp(true);
    try {
      const res = await adminUsers.requestOtp({
        email: form.email.trim(),
        name: form.name.trim(),
      });
      setResendCooldown(res.resendCooldownSeconds || 60);
      toast.success(`New verification code sent to ${form.email.trim()}`);
    } catch (err) {
      toast.error(errorMessage(err, "Failed to resend code."));
    } finally {
      setSendingOtp(false);
    }
  }

  async function handleVerifyAndCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!otp.trim()) {
      toast.error("Please enter the 6-digit verification code.");
      return;
    }
    await executeAssignment(otp.trim());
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
                      {row.role === "USER" && !row.deletedAt ? (
                        <Button
                          variant="ghost"
                          onClick={() => openAssignModal(row)}
                          title="Assign Course to this learner"
                          className="text-primary-700 hover:bg-primary-50"
                        >
                          <GraduationCap className="size-3.5" /> Assign Course
                        </Button>
                      ) : null}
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
              className="fixed inset-0 z-200 flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-hidden"
              role="presentation"
            >
              <button
                type="button"
                aria-label="Close dialog backdrop"
                className="fixed inset-0 cursor-pointer bg-slate-950/60 backdrop-blur-xs transition-opacity"
                onClick={() => setCreateOpen(false)}
              />
              <div
                role="dialog"
                aria-modal="true"
                className="relative z-10 flex max-h-[92vh] w-full max-w-2xl flex-col rounded-2xl bg-white shadow-2xl overflow-hidden border border-slate-200 my-auto"
              >
                {/* Fixed Modal Header */}
                <div className="flex items-center justify-between border-b border-slate-200/80 px-6 py-4 bg-slate-50/80 shrink-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary-700/10 text-primary-700 shrink-0">
                      {step === "details" ? (
                        <GraduationCap className="size-5" strokeWidth={2} />
                      ) : (
                        <KeyRound className="size-5" strokeWidth={2} />
                      )}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-heading text-base font-bold text-slate-900 truncate">
                        {step === "details"
                          ? modalMode === "assign"
                            ? "Assign Course to Learner"
                            : "Create User & Assign Course"
                          : "Verify Email with OTP"}
                      </h3>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {step === "details"
                          ? modalMode === "assign"
                            ? `Assign course & batch to ${form.name || form.email} with custom/default pricing (No GST)`
                            : "Enter learner details, select category, course, scheduled batch and pricing"
                          : `Enter the 6-digit verification code sent to ${form.email}`}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    onClick={() => setCreateOpen(false)}
                    aria-label="Close"
                    className="size-8 p-0 rounded-lg hover:bg-slate-200/60 shrink-0 ml-2"
                  >
                    <X className="size-4" />
                  </Button>
                </div>

                {step === "details" ? (
                  <form
                    className="flex flex-1 flex-col min-h-0 overflow-hidden"
                    onSubmit={handleFormSubmit}
                  >
                    <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-4">
                      {modalMode === "assign" ? (
                        <div className="flex items-center gap-2.5 rounded-xl border border-blue-200 bg-blue-50/80 px-3.5 py-2.5 text-xs text-blue-900">
                          <UserCheck className="size-4 text-blue-700 shrink-0" />
                          <span>
                            Assigning course to existing verified learner. <strong>No OTP code is required.</strong>
                          </span>
                        </div>
                      ) : null}
                      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                        <Field
                          label="Full Name"
                          required
                          className="sm:col-span-1"
                        >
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
                            disabled={modalMode === "assign"}
                            value={form.email}
                            onChange={(e) =>
                              setForm((p) => ({ ...p, email: e.target.value }))
                            }
                            placeholder="learner@company.com"
                            className={
                              modalMode === "assign"
                                ? "bg-slate-100 cursor-not-allowed text-slate-600 opacity-80"
                                : ""
                            }
                          />
                        </Field>
                      </div>

                      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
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
                              setForm((p) => ({
                                ...p,
                                company: e.target.value,
                              }))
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

                      <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                        <div className="flex items-center justify-between mb-3 border-b border-slate-200/80 pb-2.5">
                          <div>
                            <h4 className="font-heading text-xs font-bold text-slate-900 uppercase tracking-wide">
                              Course & Batch Assignment
                            </h4>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              Select category first to unlock published courses
                              and batches
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <Field
                            label="1. Select Category"
                            required
                            className="sm:col-span-1"
                          >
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
                                <option value="">-- Choose Category --</option>
                                {categories.map((cat) => (
                                  <option key={cat.id} value={cat.id}>
                                    {cat.name}
                                  </option>
                                ))}
                              </Select>
                            )}
                          </Field>

                          <Field
                            label="2. Select Course"
                            required
                            className="sm:col-span-1"
                          >
                            {!form.categoryId ? (
                              <Select
                                disabled
                                value=""
                                className="opacity-60 cursor-not-allowed bg-slate-100"
                              >
                                <option value="">
                                  -- Choose Category first --
                                </option>
                              </Select>
                            ) : loadingCourses ? (
                              <div className="flex items-center gap-2 py-2 text-xs text-slate-500">
                                <Spinner /> Loading courses...
                              </div>
                            ) : filteredCourses.length === 0 ? (
                              <div className="rounded-lg border border-amber-200 bg-amber-50 p-2 text-xs text-amber-800">
                                No courses in this category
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
                                <option value="">-- Choose Course --</option>
                                {filteredCourses.map((c) => (
                                  <option key={c.id} value={c.id}>
                                    {c.title}
                                  </option>
                                ))}
                              </Select>
                            )}
                          </Field>

                          <Field
                            label="3. Select Batch"
                            required
                            className="sm:col-span-2"
                          >
                            {!form.courseId ? (
                              <Select
                                disabled
                                value=""
                                className="opacity-60 cursor-not-allowed bg-slate-100"
                              >
                                <option value="">
                                  -- Choose Course first --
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

                      {/* Pricing Selection: Default vs Custom Price (0% GST) */}
                      {selectedCourse ? (
                        <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 space-y-3">
                          <div className="flex items-center justify-between border-b border-slate-200/80 pb-2">
                            <div>
                              <h4 className="font-heading text-xs font-bold text-slate-900 uppercase tracking-wide">
                                Enrollment Pricing & Fee
                              </h4>
                              <p className="text-[11px] text-slate-500 mt-0.5">
                                Select course standard price or enter a negotiated custom price. (No GST applied for admin enrollments)
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <button
                              type="button"
                              onClick={() => {
                                setPriceType("default");
                                setCustomPriceInput("");
                              }}
                              className={`flex flex-col items-start p-3 rounded-xl border text-left transition cursor-pointer ${
                                priceType === "default"
                                  ? "border-primary-700 bg-primary-50/60 ring-2 ring-primary-700/20"
                                  : "border-slate-200 bg-white hover:border-slate-300"
                              }`}
                            >
                              <div className="flex items-center justify-between w-full">
                                <span className="text-xs font-bold text-slate-900">
                                  Course Default Price
                                </span>
                                {priceType === "default" ? (
                                  <span className="size-2 rounded-full bg-primary-700" />
                                ) : null}
                              </div>
                              <span className="text-sm font-extrabold text-slate-900 mt-1">
                                ₹ {(defaultPricing?.unitPrice ?? 0).toLocaleString("en-IN")} INR
                              </span>
                              <span className="text-[10px] text-slate-400 mt-0.5">
                                Standard course fee (0% GST)
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setPriceType("custom");
                                if (!customPriceInput) {
                                  setCustomPriceInput(
                                    String(defaultPricing?.unitPrice ?? ""),
                                  );
                                }
                              }}
                              className={`flex flex-col items-start p-3 rounded-xl border text-left transition cursor-pointer ${
                                priceType === "custom"
                                  ? "border-primary-700 bg-primary-50/60 ring-2 ring-primary-700/20"
                                  : "border-slate-200 bg-white hover:border-slate-300"
                              }`}
                            >
                              <div className="flex items-center justify-between w-full">
                                <span className="text-xs font-bold text-slate-900">
                                  Custom Price
                                </span>
                                {priceType === "custom" ? (
                                  <span className="size-2 rounded-full bg-primary-700" />
                                ) : null}
                              </div>
                              <span className="text-sm font-extrabold text-slate-900 mt-1">
                                {customPriceInput !== "" && !isNaN(Number(customPriceInput))
                                  ? `₹ ${Number(customPriceInput).toLocaleString("en-IN")} INR`
                                  : "Enter custom fee"}
                              </span>
                              <span className="text-[10px] text-slate-400 mt-0.5">
                                Custom agreed price (0% GST)
                              </span>
                            </button>
                          </div>

                          {priceType === "custom" ? (
                            <Field label="Custom Price (INR) *" required>
                              <div className="relative">
                                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                                  ₹
                                </span>
                                <Input
                                  type="number"
                                  min="0"
                                  step="1"
                                  required
                                  value={customPriceInput}
                                  onChange={(e) => setCustomPriceInput(e.target.value)}
                                  placeholder="e.g. 15000 (or 0 for complimentary)"
                                  className="pl-8"
                                />
                              </div>
                            </Field>
                          ) : null}
                        </div>
                      ) : null}

                      {adminPricingSummary ? (
                        <div className="rounded-xl border border-blue-200 bg-linear-to-br from-blue-50/90 to-indigo-50/50 p-4 text-xs text-slate-800 space-y-2">
                          <div className="flex items-center justify-between border-b border-blue-200/80 pb-2">
                            <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                              <span>Fee & Invoice Summary</span>
                            </span>
                            <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 uppercase tracking-wide">
                              No GST (Admin Assignment)
                            </span>
                          </div>

                          <div className="flex justify-between text-slate-600">
                            <span>Course Fee (Standard)</span>
                            <span className="font-medium text-slate-900">
                              ₹ {adminPricingSummary.standardPrice.toLocaleString("en-IN")}
                            </span>
                          </div>

                          {adminPricingSummary.customDiscount > 0 ? (
                            <div className="flex justify-between text-emerald-700 font-semibold">
                              <span>Special Discount / Concession</span>
                              <span>
                                − ₹ {adminPricingSummary.customDiscount.toLocaleString("en-IN")}
                              </span>
                            </div>
                          ) : null}

                          {adminPricingSummary.earlyBirdActive && adminPricingSummary.earlyBirdDiscount > 0 ? (
                            <div className="flex justify-between text-sky-700 font-semibold">
                              <span>Early Bird Discount</span>
                              <span>
                                − ₹ {adminPricingSummary.earlyBirdDiscount.toLocaleString("en-IN")}
                              </span>
                            </div>
                          ) : null}

                          <div className="flex justify-between text-slate-500">
                            <span>GST (0%)</span>
                            <span className="font-medium text-slate-500">
                              ₹ 0 (Not applicable)
                            </span>
                          </div>

                          <div className="flex justify-between border-t border-blue-200/80 pt-2 font-heading text-sm font-bold text-slate-900">
                            <span>Total Paid / Invoice Amount</span>
                            <span className="text-primary-700 font-extrabold">
                              ₹ {adminPricingSummary.totalAmount.toLocaleString("en-IN")} INR
                            </span>
                          </div>
                        </div>
                      ) : null}

                      <div className="rounded-lg bg-slate-100 border border-slate-200 p-3 text-xs text-slate-600 leading-relaxed">
                        <strong>Process:</strong>{" "}
                        {modalMode === "assign"
                          ? "Clicking Assign Course will immediately enroll this learner and send the tax invoice PDF (at the specified amount with no GST) to their email. No OTP is required."
                          : "For new learners, an OTP code will be sent to verify the email address before account creation. For existing learners, the course will be assigned directly without requiring an OTP."}
                      </div>
                    </div>

                    {/* Fixed Modal Footer */}
                    <div className="border-t border-slate-200/80 bg-slate-50/80 px-6 py-3.5 flex justify-end items-center gap-2 shrink-0">
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => setCreateOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" loading={sendingOtp || creating}>
                        {modalMode === "assign"
                          ? "Assign Course & Send Invoice"
                          : "Continue"}
                      </Button>
                    </div>
                  </form>
                ) : (
                  <form
                    className="flex flex-1 flex-col min-h-0 overflow-hidden"
                    onSubmit={handleVerifyAndCreate}
                  >
                    <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-4">
                      <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                        <div className="flex items-start gap-3">
                          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-700/10 text-primary-700 mt-0.5">
                            <Mail className="size-4.5" />
                          </span>
                          <div className="text-xs space-y-1">
                            <p className="font-semibold text-slate-900">
                              Verification Code Sent
                            </p>
                            <p className="text-slate-600">
                              A 6-digit OTP was sent to{" "}
                              <span className="font-bold text-slate-900">
                                {form.email}
                              </span>
                              . Please enter the OTP to complete verification.
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 pt-3 border-t border-slate-200/80 text-xs text-slate-600 grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div>
                            <span className="text-slate-400">Learner:</span>{" "}
                            <span className="font-medium text-slate-800">
                              {form.name}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-400">Course:</span>{" "}
                            <span className="font-medium text-slate-800">
                              {selectedCourse?.title || "—"}
                            </span>
                          </div>
                          {adminPricingSummary ? (
                            <>
                              <div>
                                <span className="text-slate-400">Course Fee:</span>{" "}
                                <span className="font-medium text-slate-800">
                                  ₹ {adminPricingSummary.standardPrice.toLocaleString("en-IN")}
                                </span>
                              </div>
                              {adminPricingSummary.customDiscount > 0 ? (
                                <div>
                                  <span className="text-slate-400">Concession:</span>{" "}
                                  <span className="font-semibold text-emerald-600">
                                    −₹ {adminPricingSummary.customDiscount.toLocaleString("en-IN")}
                                  </span>
                                </div>
                              ) : null}
                              <div>
                                <span className="text-slate-400">
                                  Total Paid (0% GST):
                                </span>{" "}
                                <span className="font-bold text-primary-700">
                                  ₹{" "}
                                  {adminPricingSummary.totalAmount.toLocaleString(
                                    "en-IN",
                                  )}{" "}
                                  INR
                                </span>
                              </div>
                            </>
                          ) : null}
                        </div>
                      </div>

                      <Field label="Enter 6-digit OTP" required>
                        <Input
                          type="text"
                          inputMode="numeric"
                          autoFocus
                          required
                          maxLength={6}
                          value={otp}
                          onChange={(e) =>
                            setOtp(e.target.value.replace(/\D/g, ""))
                          }
                          placeholder="123456"
                          className="text-center text-xl font-mono tracking-widest py-2.5"
                        />
                      </Field>

                      <div className="flex items-center justify-between text-xs px-1">
                        <span className="text-slate-500">
                          Didn&apos;t receive code?
                        </span>
                        <button
                          type="button"
                          onClick={handleResendOtp}
                          disabled={resendCooldown > 0 || sendingOtp}
                          className="font-semibold text-primary-700 hover:text-primary-800 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCw
                            className={`size-3.5 ${sendingOtp ? "animate-spin" : ""}`}
                          />
                          {resendCooldown > 0
                            ? `Resend in ${resendCooldown}s`
                            : "Resend Code"}
                        </button>
                      </div>

                      <div className="rounded-lg bg-emerald-50/90 border border-emerald-200 p-3 text-xs text-emerald-900 leading-relaxed flex items-start gap-2">
                        <CheckCircle2 className="size-4 shrink-0 text-emerald-600 mt-0.5" />
                        <span>
                          Upon verification, the enrollment will be activated with
                          an official invoice PDF (at the specified price with no GST)
                          and confirmation emailed to the learner automatically.
                        </span>
                      </div>
                    </div>

                    {/* Fixed Modal Footer */}
                    <div className="border-t border-slate-200/80 bg-slate-50/80 px-6 py-3.5 flex justify-between items-center gap-2 shrink-0">
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => setStep("details")}
                        disabled={creating}
                      >
                        <ArrowLeft className="size-4" /> Back
                      </Button>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="secondary"
                          onClick={() => setCreateOpen(false)}
                          disabled={creating}
                        >
                          Cancel
                        </Button>
                        <Button type="submit" loading={creating}>
                          {modalMode === "assign"
                            ? "Verify OTP & Assign Course"
                            : "Verify OTP & Create User"}
                        </Button>
                      </div>
                    </div>
                  </form>
                )}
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
