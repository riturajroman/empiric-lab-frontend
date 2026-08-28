"use client";

import { useEffect, useMemo, useState } from "react";
import {
  X,
  Tag,
  Percent,
  IndianRupee,
  Layers,
  GraduationCap,
  Check,
  AlertCircle,
  Search,
  CheckCircle2,
  SlidersHorizontal,
} from "lucide-react";
import {
  adminCategories,
  adminCourses,
  type AdminCategory,
  type AdminCourse,
} from "@/lib/admin-api";
import { Button, Field, Input } from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";
import type { CouponItem, CouponFormInput } from "@/types/coupons";

function toDatetimeLocal(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
}

function todayDatetimeLocalMin() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
}

type Props = {
  open: boolean;
  coupon?: CouponItem | null;
  onClose: () => void;
  onSaved: () => void;
  onSave: (data: Partial<CouponFormInput>) => Promise<void>;
};

function CouponEditorDialog({
  coupon,
  onClose,
  onSaved,
  onSave,
}: {
  coupon?: CouponItem | null;
  onClose: () => void;
  onSaved: () => void;
  onSave: (data: Partial<CouponFormInput>) => Promise<void>;
}) {
  const toast = useToast();
  const [saving, setSaving] = useState(false);

  // Categories and courses for scope targeting
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [courses, setCourses] = useState<AdminCourse[]>([]);

  // Selected Category filter in Course picker ("all" or categoryId)
  const [selectedCategoryTab, setSelectedCategoryTab] = useState<string>(() => {
    return coupon?.categoryIds && coupon.categoryIds.length > 0
      ? coupon.categoryIds[0]
      : "all";
  });
  const [courseSearch, setCourseSearch] = useState("");

  const [form, setForm] = useState<CouponFormInput>(() => {
    if (coupon) {
      return {
        code: coupon.code,
        description: coupon.description || "",
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        maxDiscountAmount: coupon.maxDiscountAmount ?? null,
        minOrderAmount: coupon.minOrderAmount ?? null,
        scopeType: coupon.scopeType,
        categoryIds: Array.isArray(coupon.categoryIds)
          ? coupon.categoryIds
          : [],
        courseIds: Array.isArray(coupon.courseIds) ? coupon.courseIds : [],
        maxUses: coupon.maxUses ?? null,
        maxUsesPerUser: coupon.maxUsesPerUser ?? 1,
        startsAt: toDatetimeLocal(coupon.startsAt),
        expiresAt: toDatetimeLocal(coupon.expiresAt),
        isActive: coupon.isActive,
      };
    }
    return {
      code: "",
      description: "",
      discountType: "PERCENTAGE",
      discountValue: 10,
      maxDiscountAmount: null,
      minOrderAmount: null,
      scopeType: "ALL",
      categoryIds: [],
      courseIds: [],
      maxUses: null,
      maxUsesPerUser: 1,
      startsAt: "",
      expiresAt: "",
      isActive: true,
    };
  });

  // Fetch categories and courses on mount
  useEffect(() => {
    let cancelled = false;
    Promise.all([
      adminCategories
        .list({ pageSize: 100 })
        .catch(() => ({ items: [] as AdminCategory[] })),
      adminCourses
        .list({ pageSize: 200 })
        .catch(() => ({ items: [] as AdminCourse[] })),
    ]).then(([catRes, crsRes]) => {
      if (cancelled) return;
      const cats = catRes.items || [];
      const crss = crsRes.items || [];
      setCategories(cats);
      setCourses(crss);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Map of categoryId -> Category Name for quick lookup
  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((c) => map.set(c.id, c.name));
    return map;
  }, [categories]);

  // Filtered courses for course-picker
  const coursesInSelectedCategory = useMemo(() => {
    let list = courses;
    if (selectedCategoryTab && selectedCategoryTab !== "all") {
      list = list.filter((c) => c.categoryId === selectedCategoryTab);
    }
    if (courseSearch.trim()) {
      const q = courseSearch.toLowerCase();
      list = list.filter((c) => c.title.toLowerCase().includes(q));
    }
    return list;
  }, [courses, selectedCategoryTab, courseSearch]);

  const selectedCoursesDetails = useMemo(() => {
    return courses.filter((c) => form.courseIds.includes(c.id));
  }, [courses, form.courseIds]);

  function handleToggleCategory(catId: string) {
    setForm((prev) => {
      const exists = prev.categoryIds.includes(catId);
      const next = exists
        ? prev.categoryIds.filter((id) => id !== catId)
        : [...prev.categoryIds, catId];
      return { ...prev, categoryIds: next };
    });
  }

  function handleSelectAllCategories() {
    setForm((prev) => ({
      ...prev,
      categoryIds: categories.map((c) => c.id),
    }));
  }

  function handleDeselectAllCategories() {
    setForm((prev) => ({
      ...prev,
      categoryIds: [],
    }));
  }

  function handleToggleCourse(crsId: string) {
    setForm((prev) => {
      const exists = prev.courseIds.includes(crsId);
      const next = exists
        ? prev.courseIds.filter((id) => id !== crsId)
        : [...prev.courseIds, crsId];
      return { ...prev, courseIds: next };
    });
  }

  function handleSelectAllInCurrentView() {
    const idsInView = coursesInSelectedCategory.map((c) => c.id);
    setForm((prev) => {
      const combined = Array.from(new Set([...prev.courseIds, ...idsInView]));
      return { ...prev, courseIds: combined };
    });
  }

  function handleDeselectAllInCurrentView() {
    const idsInView = new Set(coursesInSelectedCategory.map((c) => c.id));
    setForm((prev) => ({
      ...prev,
      courseIds: prev.courseIds.filter((id) => !idsInView.has(id)),
    }));
  }

  function handleClearAllSelectedCourses() {
    setForm((prev) => ({
      ...prev,
      courseIds: [],
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanCode = form.code.trim().toUpperCase();
    if (!cleanCode) {
      toast.error("Please enter a valid coupon code.");
      return;
    }
    if (form.discountValue <= 0) {
      toast.error("Discount value must be greater than 0.");
      return;
    }
    if (form.discountType === "PERCENTAGE" && form.discountValue > 100) {
      toast.error("Percentage discount cannot exceed 100%.");
      return;
    }
    if (form.scopeType === "CATEGORY" && form.categoryIds.length === 0) {
      toast.error("Please select at least one category.");
      return;
    }
    if (form.scopeType === "COURSE" && form.courseIds.length === 0) {
      toast.error("Please select at least one course.");
      return;
    }

    if (form.startsAt && form.expiresAt) {
      const s = new Date(form.startsAt).getTime();
      const ex = new Date(form.expiresAt).getTime();
      if (s >= ex) {
        toast.error("Start date & time must be before expiry date & time.");
        return;
      }
    }

    setSaving(true);
    try {
      await onSave({
        code: cleanCode,
        description: form.description?.trim() || undefined,
        discountType: form.discountType,
        discountValue: Number(form.discountValue),
        maxDiscountAmount: form.maxDiscountAmount
          ? Number(form.maxDiscountAmount)
          : null,
        minOrderAmount: form.minOrderAmount
          ? Number(form.minOrderAmount)
          : null,
        scopeType: form.scopeType,
        categoryIds: form.scopeType === "CATEGORY" ? form.categoryIds : [],
        courseIds: form.scopeType === "COURSE" ? form.courseIds : [],
        maxUses: form.maxUses ? Number(form.maxUses) : null,
        maxUsesPerUser: form.maxUsesPerUser ? Number(form.maxUsesPerUser) : 1,
        startsAt: form.startsAt
          ? new Date(form.startsAt).toISOString()
          : undefined,
        expiresAt: form.expiresAt
          ? new Date(form.expiresAt).toISOString()
          : undefined,
        isActive: form.isActive,
      });
      toast.success(
        coupon
          ? `Coupon ${cleanCode} updated successfully.`
          : `Coupon ${cleanCode} created successfully.`,
      );
      onSaved();
      onClose();
    } catch (err) {
      toast.error(errorMessage(err, "Failed to save coupon."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs transition-opacity cursor-pointer"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative flex max-h-[94vh] w-full max-w-4xl flex-col rounded-2xl bg-white shadow-2xl overflow-hidden border border-slate-200 my-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-primary-700 text-white shadow-xs">
              <Tag className="size-5" />
            </div>
            <div>
              <h2 className="font-heading text-lg font-bold text-slate-900">
                {coupon ? `Edit Coupon: ${coupon.code}` : "Create New Coupon"}
              </h2>
              <p className="text-xs text-slate-500">
                Configure discount rates, targeting rules, usage limits, and
                validity.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-200 hover:text-slate-800 transition cursor-pointer"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-6 space-y-6"
        >
          {/* Section 1: Basic Information */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="flex size-6 items-center justify-center rounded-full bg-slate-900 text-[11px] font-bold text-white">
                1
              </span>
              <h3 className="font-heading text-xs font-bold text-slate-800 uppercase tracking-wider">
                Coupon Code & Campaign Info
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field
                label="Coupon Code"
                required
                hint="Alphanumeric code entered by user at checkout"
              >
                <div className="relative">
                  <Input
                    required
                    placeholder="e.g. SUMMER25"
                    value={form.code}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        code: e.target.value
                          .toUpperCase()
                          .replace(/[^A-Z0-9_-]/g, ""),
                      }))
                    }
                    className="font-mono font-bold tracking-wider uppercase text-primary-700 text-base"
                  />
                </div>
              </Field>

              <Field
                label="Description / Campaign Name"
                hint="e.g. 25% Off Summer Sprint Sale"
              >
                <Input
                  placeholder="e.g. Summer Special 25% Off"
                  value={form.description}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, description: e.target.value }))
                  }
                />
              </Field>
            </div>

            {/* Active Toggle Switch with clear Live status badge */}
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
              <div className="flex items-center gap-3">
                <div
                  className={`flex size-8 items-center justify-center rounded-lg ${
                    form.isActive
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-slate-200 text-slate-500"
                  }`}
                >
                  <CheckCircle2 className="size-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-slate-900">
                      Coupon Status
                    </p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        form.isActive
                          ? "bg-emerald-500 text-white"
                          : "bg-slate-300 text-slate-700"
                      }`}
                    >
                      {form.isActive ? "Active / Enabled" : "Paused / Disabled"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {form.isActive
                      ? "Coupon is live and can be redeemed by customers at checkout."
                      : "Coupon is temporarily disabled and will not apply at checkout."}
                  </p>
                </div>
              </div>

              <label className="relative inline-flex cursor-pointer items-center">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, isActive: e.target.checked }))
                  }
                  className="peer sr-only"
                />
                <div className="peer h-7 w-12 rounded-full bg-slate-300 after:absolute after:top-1 after:left-1 after:h-5 after:w-5 after:rounded-full after:border after:border-slate-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-emerald-600 peer-checked:after:translate-x-5 peer-checked:after:border-white peer-focus:outline-hidden cursor-pointer" />
              </label>
            </div>
          </div>

          <hr className="border-slate-200" />

          {/* Section 2: Discount Value & Rules */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="flex size-6 items-center justify-center rounded-full bg-slate-900 text-[11px] font-bold text-white">
                2
              </span>
              <h3 className="font-heading text-xs font-bold text-slate-800 uppercase tracking-wider">
                Discount Type & Value
              </h3>
            </div>

            {/* Discount Type Picker */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() =>
                  setForm((p) => ({ ...p, discountType: "PERCENTAGE" }))
                }
                className={`flex items-center justify-center gap-2 rounded-xl border p-3.5 text-sm font-bold transition cursor-pointer ${
                  form.discountType === "PERCENTAGE"
                    ? "border-primary-700 bg-primary-50 text-primary-700 shadow-xs ring-2 ring-primary-700/20"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Percent className="size-4 text-primary-700" /> Percentage
                Discount (%)
              </button>
              <button
                type="button"
                onClick={() =>
                  setForm((p) => ({ ...p, discountType: "FIXED" }))
                }
                className={`flex items-center justify-center gap-2 rounded-xl border p-3.5 text-sm font-bold transition cursor-pointer ${
                  form.discountType === "FIXED"
                    ? "border-primary-700 bg-primary-50 text-primary-700 shadow-xs ring-2 ring-primary-700/20"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <IndianRupee className="size-4 text-primary-700" /> Flat Amount
                Discount (₹)
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field
                label={
                  form.discountType === "PERCENTAGE"
                    ? "Discount Percentage (%)"
                    : "Discount Amount (₹)"
                }
                required
              >
                <Input
                  type="number"
                  required
                  min={1}
                  max={form.discountType === "PERCENTAGE" ? 100 : undefined}
                  value={form.discountValue || ""}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      discountValue: Number(e.target.value) || 0,
                    }))
                  }
                  placeholder={
                    form.discountType === "PERCENTAGE" ? "e.g. 20" : "e.g. 1000"
                  }
                />
              </Field>

              {form.discountType === "PERCENTAGE" && (
                <Field
                  label="Max Discount Cap (₹)"
                  hint="Optional max upper limit cap"
                >
                  <Input
                    type="number"
                    min={1}
                    value={form.maxDiscountAmount ?? ""}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        maxDiscountAmount: e.target.value
                          ? Number(e.target.value)
                          : null,
                      }))
                    }
                    placeholder="e.g. 2500"
                  />
                </Field>
              )}

              <Field
                label="Min Order Value (₹)"
                hint="Minimum subtotal required"
              >
                <Input
                  type="number"
                  min={0}
                  value={form.minOrderAmount ?? ""}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      minOrderAmount: e.target.value
                        ? Number(e.target.value)
                        : null,
                    }))
                  }
                  placeholder="e.g. 5000"
                />
              </Field>
            </div>
          </div>

          <hr className="border-slate-200" />

          {/* Section 3: Scope & Targeting (Category & Course Selection) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex size-6 items-center justify-center rounded-full bg-slate-900 text-[11px] font-bold text-white">
                  3
                </span>
                <h3 className="font-heading text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Course & Category Scope
                </h3>
              </div>
            </div>

            {/* Scope Type Selector Radio Cards */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label
                className={`flex cursor-pointer flex-col rounded-xl border p-4 transition ${
                  form.scopeType === "ALL"
                    ? "border-primary-700 bg-primary-50/70 shadow-xs ring-2 ring-primary-700/20"
                    : "border-slate-300 bg-white hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-heading text-sm font-bold text-slate-900">
                    <Layers className="size-4 text-primary-700" />
                    All Courses
                  </div>
                  <input
                    type="radio"
                    name="scopeType"
                    checked={form.scopeType === "ALL"}
                    onChange={() =>
                      setForm((p) => ({ ...p, scopeType: "ALL" }))
                    }
                    className="accent-primary-700 cursor-pointer size-4"
                  />
                </div>
                <p className="mt-1.5 text-xs text-slate-500">
                  Applies to every course sitewide.
                </p>
              </label>

              <label
                className={`flex cursor-pointer flex-col rounded-xl border p-4 transition ${
                  form.scopeType === "CATEGORY"
                    ? "border-primary-700 bg-primary-50/70 shadow-xs ring-2 ring-primary-700/20"
                    : "border-slate-300 bg-white hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-heading text-sm font-bold text-slate-900">
                    <Layers className="size-4 text-primary-700" />
                    Entire Category
                  </div>
                  <input
                    type="radio"
                    name="scopeType"
                    checked={form.scopeType === "CATEGORY"}
                    onChange={() =>
                      setForm((p) => ({ ...p, scopeType: "CATEGORY" }))
                    }
                    className="accent-primary-700 cursor-pointer size-4"
                  />
                </div>
                <p className="mt-1.5 text-xs text-slate-500">
                  Applies to all courses in chosen categories.
                </p>
              </label>

              <label
                className={`flex cursor-pointer flex-col rounded-xl border p-4 transition ${
                  form.scopeType === "COURSE"
                    ? "border-primary-700 bg-primary-50/70 shadow-xs ring-2 ring-primary-700/20"
                    : "border-slate-300 bg-white hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-heading text-sm font-bold text-slate-900">
                    <GraduationCap className="size-4 text-primary-700" />
                    Specific Courses
                  </div>
                  <input
                    type="radio"
                    name="scopeType"
                    checked={form.scopeType === "COURSE"}
                    onChange={() =>
                      setForm((p) => ({ ...p, scopeType: "COURSE" }))
                    }
                    className="accent-primary-700 cursor-pointer size-4"
                  />
                </div>
                <p className="mt-1.5 text-xs text-slate-500">
                  Select individual courses by category.
                </p>
              </label>
            </div>

            {/* Scope: CATEGORY Picker */}
            {form.scopeType === "CATEGORY" && (
              <div className="rounded-xl border border-slate-300 bg-slate-50/90 p-4 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Select Categories ({form.categoryIds.length} of{" "}
                    {categories.length} selected):
                  </p>
                  <div className="flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={handleSelectAllCategories}
                      className="font-bold text-primary-700 hover:underline cursor-pointer"
                    >
                      Select All
                    </button>
                    <span className="text-slate-300">•</span>
                    <button
                      type="button"
                      onClick={handleDeselectAllCategories}
                      className="font-bold text-slate-500 hover:underline cursor-pointer"
                    >
                      Deselect All
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 max-h-64 overflow-y-auto pr-1">
                  {categories.map((cat) => {
                    const isSelected = form.categoryIds.includes(cat.id);
                    const courseCount = courses.filter(
                      (c) => c.categoryId === cat.id,
                    ).length;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleToggleCategory(cat.id)}
                        className={`flex items-center justify-between rounded-xl border p-3.5 text-left transition cursor-pointer ${
                          isSelected
                            ? "border-primary-700 bg-primary-50 text-slate-900 font-bold shadow-xs ring-1 ring-primary-700/30"
                            : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`flex size-5 shrink-0 items-center justify-center rounded-md border transition ${
                              isSelected
                                ? "border-primary-700 bg-primary-700 text-white"
                                : "border-slate-400 bg-white"
                            }`}
                          >
                            {isSelected && (
                              <Check className="size-3.5 stroke-3" />
                            )}
                          </div>
                          <span className="truncate text-sm">{cat.name}</span>
                        </div>
                        <span className="text-xs font-medium text-slate-400 shrink-0 ml-2">
                          {courseCount} courses
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Scope: COURSE Picker (Grouped by Category) */}
            {form.scopeType === "COURSE" && (
              <div className="rounded-xl border border-slate-300 bg-slate-50/90 p-4 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="size-4 text-slate-600" />
                    <p className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                      Select Courses ({form.courseIds.length} courses chosen):
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={handleSelectAllInCurrentView}
                      className="font-bold text-primary-700 hover:underline cursor-pointer"
                    >
                      Select all in view
                    </button>
                    <span className="text-slate-300">•</span>
                    <button
                      type="button"
                      onClick={handleDeselectAllInCurrentView}
                      className="font-bold text-slate-500 hover:underline cursor-pointer"
                    >
                      Deselect in view
                    </button>
                    {form.courseIds.length > 0 && (
                      <>
                        <span className="text-slate-300">•</span>
                        <button
                          type="button"
                          onClick={handleClearAllSelectedCourses}
                          className="font-bold text-rose-600 hover:underline cursor-pointer"
                        >
                          Clear all ({form.courseIds.length})
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Category Navigation Tabs */}
                <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-2.5">
                  {/* All Categories Pill */}
                  <button
                    type="button"
                    onClick={() => setSelectedCategoryTab("all")}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                      selectedCategoryTab === "all"
                        ? "bg-slate-900 text-white shadow-xs"
                        : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-300"
                    }`}
                  >
                    <span>All Categories</span>
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                        selectedCategoryTab === "all"
                          ? "bg-white/20 text-white"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {courses.length}
                    </span>
                  </button>

                  {categories.map((cat) => {
                    const countInCat = form.courseIds.filter((cid) =>
                      courses.some(
                        (c) => c.id === cid && c.categoryId === cat.id,
                      ),
                    ).length;
                    const isActive = selectedCategoryTab === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCategoryTab(cat.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                          isActive
                            ? "bg-primary-700 text-white shadow-xs ring-2 ring-primary-700/30"
                            : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-300"
                        }`}
                      >
                        <span
                          className={
                            isActive ? "text-white font-bold" : "text-slate-700"
                          }
                        >
                          {cat.name}
                        </span>
                        {countInCat > 0 && (
                          <span
                            className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                              isActive
                                ? "bg-white text-primary-700"
                                : "bg-primary-100 text-primary-700"
                            }`}
                          >
                            {countInCat}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Search in Tab */}
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-2.5 size-4 text-slate-400" />
                  <Input
                    placeholder="Search courses by title..."
                    value={courseSearch}
                    onChange={(e) => setCourseSearch(e.target.value)}
                    className="pl-9 text-xs bg-white"
                  />
                  {courseSearch && (
                    <button
                      type="button"
                      onClick={() => setCourseSearch("")}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      <X className="size-3.5" />
                    </button>
                  )}
                </div>

                {/* Courses List */}
                <div className="max-h-56 overflow-y-auto space-y-1.5 rounded-xl bg-white p-2 border border-slate-300 shadow-inner">
                  {coursesInSelectedCategory.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-400">
                      No courses found matching criteria.
                    </p>
                  ) : (
                    coursesInSelectedCategory.map((crs) => {
                      const isSelected = form.courseIds.includes(crs.id);
                      const catName = categoryMap.get(crs.categoryId);
                      return (
                        <button
                          key={crs.id}
                          type="button"
                          onClick={() => handleToggleCourse(crs.id)}
                          className={`flex w-full items-center justify-between rounded-lg p-2.5 text-left transition cursor-pointer ${
                            isSelected
                              ? "bg-primary-50 text-slate-900 border border-primary-300 font-semibold shadow-xs"
                              : "hover:bg-slate-50 text-slate-700 border border-transparent"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`flex size-5 shrink-0 items-center justify-center rounded-md border transition ${
                                isSelected
                                  ? "border-primary-700 bg-primary-700 text-white"
                                  : "border-slate-400 bg-white"
                              }`}
                            >
                              {isSelected && (
                                <Check className="size-3.5 stroke-3" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <span className="text-xs text-slate-900 font-medium block truncate">
                                {crs.title}
                              </span>
                              {catName && selectedCategoryTab === "all" && (
                                <span className="text-[10px] text-slate-400 block truncate">
                                  {catName}
                                </span>
                              )}
                            </div>
                          </div>
                          {crs.price != null && crs.price !== "" ? (
                            <span className="text-xs text-slate-700 shrink-0 font-mono font-bold ml-2">
                              ₹{Number(crs.price).toLocaleString("en-IN")}
                            </span>
                          ) : null}
                        </button>
                      );
                    })
                  )}
                </div>

                {/* Selected Courses Summary Pills */}
                {selectedCoursesDetails.length > 0 && (
                  <div className="pt-2 rounded-xl bg-white p-3 border border-slate-200">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                        Selected Courses ({selectedCoursesDetails.length}):
                      </p>
                      <button
                        type="button"
                        onClick={handleClearAllSelectedCourses}
                        className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                      >
                        Remove All
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                      {selectedCoursesDetails.map((c) => (
                        <span
                          key={c.id}
                          className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-800 border border-slate-300"
                        >
                          <span className="truncate max-w-56 font-medium">
                            {c.title}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleToggleCourse(c.id)}
                            className="hover:text-red-600 cursor-pointer text-slate-400 p-0.5 rounded-full hover:bg-slate-200"
                          >
                            <X className="size-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <hr className="border-slate-200" />

          {/* Section 4: Usage Limits & Customer Restrictions */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="flex size-6 items-center justify-center rounded-full bg-slate-900 text-[11px] font-bold text-white">
                4
              </span>
              <h3 className="font-heading text-xs font-bold text-slate-800 uppercase tracking-wider">
                Usage Limits & Customer Caps
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field
                label="Max Total Redemptions"
                hint="Blank = unlimited platform redemptions"
              >
                <Input
                  type="number"
                  min={1}
                  value={form.maxUses ?? ""}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      maxUses: e.target.value ? Number(e.target.value) : null,
                    }))
                  }
                  placeholder="e.g. 100"
                />
              </Field>

              <Field
                label="Uses Per Customer"
                hint="Number of times one customer account can use it"
              >
                <Input
                  type="number"
                  min={1}
                  value={form.maxUsesPerUser ?? 1}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      maxUsesPerUser: e.target.value
                        ? Number(e.target.value)
                        : 1,
                    }))
                  }
                  placeholder="e.g. 1"
                />
              </Field>
            </div>
          </div>

          <hr className="border-slate-200" />

          {/* Section 5: Date Range & Auto-Expiry */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="flex size-6 items-center justify-center rounded-full bg-slate-900 text-[11px] font-bold text-white">
                5
              </span>
              <h3 className="font-heading text-xs font-bold text-slate-800 uppercase tracking-wider">
                Scheduling & Automatic Expiry
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field
                label="Start Date & Time"
                hint="Leave blank to start immediately"
              >
                <Input
                  type="datetime-local"
                  min={todayDatetimeLocalMin()}
                  value={form.startsAt}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, startsAt: e.target.value }))
                  }
                />
              </Field>

              <Field
                label="Expiry Date & Time"
                hint="Leave blank for no expiration"
              >
                <Input
                  type="datetime-local"
                  min={form.startsAt || todayDatetimeLocalMin()}
                  value={form.expiresAt}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, expiresAt: e.target.value }))
                  }
                />
              </Field>
            </div>

            {/* Helper note */}
            <div className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 text-xs text-blue-950">
              <AlertCircle className="size-4 text-blue-600 shrink-0 mt-0.5" />
              <span>
                Coupons expire automatically when the local expiry time is
                reached, or when the maximum redemptions limit is met. Past
                dates are prevented from selection.
              </span>
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-4 bg-slate-50">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={saving}
            className="cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSubmit}
            loading={saving}
            className="cursor-pointer bg-primary-700 hover:bg-primary-800 text-white font-bold px-6"
          >
            {coupon ? "Save Changes" : "Create Coupon"}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function CouponEditorModal({
  open,
  coupon,
  onClose,
  onSaved,
  onSave,
}: Props) {
  if (!open) return null;

  return (
    <CouponEditorDialog
      key={coupon?.id || "new-coupon"}
      coupon={coupon}
      onClose={onClose}
      onSaved={onSaved}
      onSave={onSave}
    />
  );
}
