"use client";

import { useEffect, useState } from "react";
import {
  Tag,
  Plus,
  Search,
  Percent,
  IndianRupee,
  Layers,
  GraduationCap,
  CheckCircle2,
  AlertCircle,
  Clock3,
  Ban,
  Edit2,
  Trash2,
  Copy,
  Megaphone,
} from "lucide-react";
import { adminCoupons, adminSettings } from "@/lib/admin-api";
import { Button, Card, Field, Input, Spinner } from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useConfirm, ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { bustCmsCache } from "@/lib/cms-revalidate";
import { normalizeSiteCoupon, SITE_COUPON_KEY, type SiteCoupon } from "@/lib/site-coupon";
import { CouponEditorModal } from "@/components/admin/CouponEditorModal";
import type { CouponItem, CouponStatus, CouponFormInput } from "@/types/coupons";

function toDatetimeLocal(iso: string) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
}

function todayDatetimeLocalMin() {
  return toDatetimeLocal(new Date().toISOString());
}

export default function AdminCouponsPage() {
  const toast = useToast();
  const confirmDialog = useConfirm();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";

  const [activeTab, setActiveTab] = useState<"coupons" | "topbar">("coupons");

  // --- Coupons List State ---
  const [coupons, setCoupons] = useState<CouponItem[]>([]);
  const [loadingCoupons, setLoadingCoupons] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<CouponStatus>("ALL");

  // Modal State
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<CouponItem | null>(null);

  // --- Topbar Coupon State ---
  const [topbarDraft, setTopbarDraft] = useState<SiteCoupon>(() => normalizeSiteCoupon(null));
  const [loadingTopbar, setLoadingTopbar] = useState(true);
  const [savingTopbar, setSavingTopbar] = useState(false);

  // Load coupons list in effect
  useEffect(() => {
    let cancelled = false;
    adminCoupons
      .list({ search, status: statusFilter })
      .then((res) => {
        if (!cancelled) setCoupons(res.items || []);
      })
      .catch((err) => {
        if (!cancelled) toast.error(errorMessage(err, "Failed to load coupons."));
      })
      .finally(() => {
        if (!cancelled) setLoadingCoupons(false);
      });
    return () => {
      cancelled = true;
    };
  }, [search, statusFilter, toast]);

  function refreshCoupons() {
    setLoadingCoupons(true);
    adminCoupons
      .list({ search, status: statusFilter })
      .then((res) => setCoupons(res.items || []))
      .catch((err) => toast.error(errorMessage(err, "Failed to load coupons.")))
      .finally(() => setLoadingCoupons(false));
  }

  // Load Topbar coupon settings
  useEffect(() => {
    let cancelled = false;
    adminSettings
      .list()
      .then((settings) => {
        if (cancelled) return;
        setTopbarDraft(normalizeSiteCoupon(settings[SITE_COUPON_KEY]));
      })
      .catch((err) => !cancelled && toast.error(errorMessage(err, "Could not load topbar coupon.")))
      .finally(() => !cancelled && setLoadingTopbar(false));
    return () => {
      cancelled = true;
    };
  }, [toast]);

  // Handle create or update save
  async function handleSaveCoupon(data: Partial<CouponFormInput>) {
    if (editingCoupon) {
      await adminCoupons.update(editingCoupon.id, data);
    } else {
      await adminCoupons.create(data);
    }
  }

  // Handle delete
  function handleDeleteCoupon(c: CouponItem) {
    confirmDialog.ask(async () => {
      try {
        await adminCoupons.delete(c.id);
        toast.success(`Coupon ${c.code} deleted.`);
        refreshCoupons();
      } catch (err) {
        toast.error(errorMessage(err, "Failed to delete coupon."));
      }
    });
  }

  // Handle quick toggle active
  async function handleToggleActive(c: CouponItem) {
    try {
      await adminCoupons.toggleActive(c.id, !c.isActive);
      toast.success(`Coupon ${c.code} is now ${!c.isActive ? "Active" : "Disabled"}.`);
      refreshCoupons();
    } catch (err) {
      toast.error(errorMessage(err, "Failed to toggle status."));
    }
  }

  // Save Topbar Coupon
  async function handleSaveTopbar() {
    if (!topbarDraft.code.trim() || !topbarDraft.headline.trim()) {
      toast.error("Headline and coupon code are required.");
      return;
    }
    const percent = Math.min(100, Math.max(1, Number(topbarDraft.discountPercent) || 0));
    if (!percent) {
      toast.error("Discount percent must be between 1 and 100.");
      return;
    }
    setSavingTopbar(true);
    try {
      const payload: SiteCoupon = {
        ...topbarDraft,
        headline: topbarDraft.headline.trim(),
        message: topbarDraft.message.trim(),
        ctaLabel: topbarDraft.ctaLabel.trim() || "Claim offer",
        code: topbarDraft.code.trim().toUpperCase(),
        discountLabel: topbarDraft.discountLabel.trim(),
        discountPercent: percent,
        maxUses: Math.max(0, Math.trunc(Number(topbarDraft.maxUses) || 0)),
        usedCount: topbarDraft.usedCount,
        startsAt: topbarDraft.startsAt.trim(),
        expiresAt: topbarDraft.expiresAt.trim(),
      };
      await adminSettings.upsert(SITE_COUPON_KEY, payload);
      setTopbarDraft(payload);
      bustCmsCache();
      toast.success("Promo Top Bar settings updated.");
    } catch (err) {
      toast.error(errorMessage(err, "Failed to save promo top bar."));
    } finally {
      setSavingTopbar(false);
    }
  }

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text);
    toast.success(`Copied '${text}' to clipboard!`);
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-slate-900">
            Coupons & Discounts
          </h1>
          <p className="text-sm text-slate-500">
            Manage checkout promotional codes, course-wise & category-wise discounts, and promo top bar.
          </p>
        </div>

        {canManage && activeTab === "coupons" && (
          <Button
            onClick={() => {
              setEditingCoupon(null);
              setEditorOpen(true);
            }}
            className="flex items-center gap-2 self-start"
          >
            <Plus className="size-4" />
            Create Coupon
          </Button>
        )}
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab("coupons")}
          className={`flex items-center gap-2 border-b-2 px-5 py-3 font-heading text-sm font-bold transition cursor-pointer ${
            activeTab === "coupons"
              ? "border-primary-700 text-primary-700"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          <Tag className="size-4" />
          Checkout Coupons ({coupons.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("topbar")}
          className={`flex items-center gap-2 border-b-2 px-5 py-3 font-heading text-sm font-bold transition cursor-pointer ${
            activeTab === "topbar"
              ? "border-primary-700 text-primary-700"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          <Megaphone className="size-4" />
          Promo Top Bar
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 border border-slate-200">
            {topbarDraft.usedCount || 0} used
          </span>
          {topbarDraft.enabled && (
            <span className="size-2 rounded-full bg-emerald-500" />
          )}
        </button>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          TAB 1: CHECKOUT COUPONS LIST
      ───────────────────────────────────────────────────────────── */}
      {activeTab === "coupons" && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between p-4">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3 top-2.5 size-4 text-slate-400" />
              <Input
                placeholder="Search by coupon code or campaign..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { key: "ALL", label: "All Status" },
                  { key: "ACTIVE", label: "Active" },
                  { key: "SCHEDULED", label: "Scheduled" },
                  { key: "EXPIRED", label: "Expired" },
                  { key: "DISABLED", label: "Disabled" },
                ] as const
              ).map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setStatusFilter(s.key)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    statusFilter === s.key
                      ? "bg-slate-900 text-white shadow-xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </Card>

          {/* Coupons Table */}
          {loadingCoupons ? (
            <div className="flex justify-center py-16">
              <Spinner />
            </div>
          ) : coupons.length === 0 ? (
            <Card className="flex flex-col items-center justify-center py-16 text-center">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <Tag className="size-7" />
              </div>
              <h3 className="mt-4 font-heading text-base font-bold text-slate-900">
                No coupons found
              </h3>
              <p className="mt-1 max-w-sm text-sm text-slate-500">
                {search || statusFilter !== "ALL"
                  ? "No coupons match your filter criteria. Try clearing the search or filter."
                  : "Create promotional coupons to offer discounts on courses and categories."}
              </p>
              {canManage && (
                <Button
                  onClick={() => {
                    setEditingCoupon(null);
                    setEditorOpen(true);
                  }}
                  className="mt-5"
                >
                  <Plus className="size-4 mr-1.5" />
                  Create First Coupon
                </Button>
              )}
            </Card>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-600">
                  <thead className="border-b border-slate-200 bg-slate-50/80 font-heading text-xs font-bold text-slate-700 uppercase tracking-wider">
                    <tr>
                      <th className="px-5 py-3.5">Code & Campaign</th>
                      <th className="px-5 py-3.5">Discount Rate</th>
                      <th className="px-5 py-3.5">Scope & Targeting</th>
                      <th className="px-5 py-3.5">Redemptions</th>
                      <th className="px-5 py-3.5">Validity & Status</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {coupons.map((c) => {
                      const isExpired = c.computedStatus === "EXPIRED";
                      const isScheduled = c.computedStatus === "SCHEDULED";
                      const isLimitReached = c.computedStatus === "LIMIT_REACHED";
                      const isDisabled = c.computedStatus === "DISABLED";
                      const isActive = c.computedStatus === "ACTIVE";

                      const usagePercent =
                        c.maxUses && c.maxUses > 0
                          ? Math.min(100, Math.round((c.usedCount / c.maxUses) * 100))
                          : null;

                      return (
                        <tr key={c.id} className="hover:bg-slate-50/60 transition">
                          {/* Code & Campaign */}
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-sm font-bold tracking-wider text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
                                {c.code}
                              </span>
                              <button
                                type="button"
                                onClick={() => copyToClipboard(c.code)}
                                title="Copy code"
                                className="text-slate-400 hover:text-slate-700 cursor-pointer p-1 rounded-md hover:bg-slate-200 transition"
                              >
                                <Copy className="size-3.5" />
                              </button>
                            </div>
                            {c.description && (
                              <p className="mt-1 text-xs text-slate-500 line-clamp-1">
                                {c.description}
                              </p>
                            )}
                          </td>

                          {/* Discount Rate */}
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-1.5 font-bold text-slate-900">
                              {c.discountType === "PERCENTAGE" ? (
                                <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md text-xs font-bold border border-emerald-200">
                                  <Percent className="size-3" />
                                  {c.discountValue}% OFF
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-0.5 text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md text-xs font-bold border border-blue-200">
                                  <IndianRupee className="size-3" />
                                  {c.discountValue.toLocaleString("en-IN")} FLAT
                                </span>
                              )}
                            </div>
                            {c.maxDiscountAmount && (
                              <p className="mt-0.5 text-[11px] text-slate-500">
                                Capped at ₹{c.maxDiscountAmount.toLocaleString("en-IN")}
                              </p>
                            )}
                            {c.minOrderAmount && (
                              <p className="text-[11px] text-slate-400">
                                Min order: ₹{c.minOrderAmount.toLocaleString("en-IN")}
                              </p>
                            )}
                          </td>

                          {/* Scope & Targeting */}
                          <td className="px-5 py-4">
                            {c.scopeType === "ALL" ? (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200">
                                <Layers className="size-3" />
                                All Courses
                              </span>
                            ) : c.scopeType === "CATEGORY" ? (
                              <div>
                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                                  <Layers className="size-3" />
                                  {c.categoryIds.length} {c.categoryIds.length === 1 ? "Category" : "Categories"}
                                </span>
                                {c.categoryNames && c.categoryNames.length > 0 && (
                                  <p className="mt-0.5 text-[11px] text-slate-500 line-clamp-1 max-w-40">
                                    {c.categoryNames.join(", ")}
                                  </p>
                                )}
                              </div>
                            ) : (
                              <div>
                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-200">
                                  <GraduationCap className="size-3" />
                                  {c.courseIds.length} {c.courseIds.length === 1 ? "Course" : "Courses"}
                                </span>
                                {c.courseTitles && c.courseTitles.length > 0 && (
                                  <p className="mt-0.5 text-[11px] text-slate-500 line-clamp-1 max-w-40">
                                    {c.courseTitles.join(", ")}
                                  </p>
                                )}
                              </div>
                            )}
                          </td>

                          {/* Redemptions Progress */}
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-slate-900">
                                {c.usedCount}
                              </span>
                              <span className="text-xs text-slate-400">
                                / {c.maxUses ? c.maxUses : "∞"}
                              </span>
                            </div>
                            {usagePercent !== null && (
                              <div className="mt-1.5 w-24 overflow-hidden rounded-full bg-slate-100 h-1.5">
                                <div
                                  className={`h-full rounded-full transition-all ${
                                    usagePercent >= 100
                                      ? "bg-rose-500"
                                      : usagePercent > 75
                                      ? "bg-amber-500"
                                      : "bg-primary-700"
                                  }`}
                                  style={{ width: `${usagePercent}%` }}
                                />
                              </div>
                            )}
                          </td>

                          {/* Validity & Status */}
                          <td className="px-5 py-4">
                            <div>
                              {isActive && (
                                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                                  <CheckCircle2 className="size-3" /> Active
                                </span>
                              )}
                              {isScheduled && (
                                <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                                  <Clock3 className="size-3" /> Scheduled
                                </span>
                              )}
                              {isExpired && (
                                <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                                  <AlertCircle className="size-3" /> Expired
                                </span>
                              )}
                              {isLimitReached && (
                                <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                                  <Ban className="size-3" /> Limit Reached
                                </span>
                              )}
                              {isDisabled && (
                                <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                                  Disabled
                                </span>
                              )}
                            </div>

                            {c.expiresAt ? (
                              <p className="mt-1 text-[11px] text-slate-500">
                                Exp: {new Date(c.expiresAt).toLocaleDateString("en-IN", {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                })}
                              </p>
                            ) : (
                              <p className="mt-1 text-[11px] text-slate-400">No expiry</p>
                            )}
                          </td>

                          {/* Actions */}
                          <td className="px-5 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {canManage && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleToggleActive(c)}
                                    title={c.isActive ? "Deactivate" : "Activate"}
                                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                                      c.isActive
                                        ? "bg-slate-100 text-slate-700 hover:bg-slate-200"
                                        : "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                                    }`}
                                  >
                                    {c.isActive ? "Pause" : "Enable"}
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingCoupon(c);
                                      setEditorOpen(true);
                                    }}
                                    title="Edit coupon"
                                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition cursor-pointer"
                                  >
                                    <Edit2 className="size-4" />
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleDeleteCoupon(c)}
                                    title="Delete coupon"
                                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
                                  >
                                    <Trash2 className="size-4" />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          TAB 2: PROMO TOP BAR SETTINGS
      ───────────────────────────────────────────────────────────── */}
      {activeTab === "topbar" && (
        <Card className="max-w-3xl space-y-6">
          <div>
            <h2 className="font-heading text-lg font-bold text-slate-900">
              Promo Top Bar Settings
            </h2>
            <p className="text-xs text-slate-500">
              Configure the sitewide promotional announcement banner appearing at the very top of the website.
            </p>
          </div>

          {loadingTopbar ? (
            <div className="flex justify-center py-12">
              <Spinner />
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveTopbar();
              }}
              className="space-y-5"
            >
              {/* Promo Topbar Usage & Redemptions Stats */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5">
                <div className="rounded-xl bg-white p-3 border border-slate-200/80 shadow-xs">
                  <p className="text-xs font-medium text-slate-500">Total Uses / Claims</p>
                  <p className="mt-1 font-heading text-2xl font-bold text-slate-900">
                    {topbarDraft.usedCount || 0}
                    <span className="text-xs font-normal text-slate-400 ml-1.5">
                      / {topbarDraft.maxUses > 0 ? topbarDraft.maxUses : "∞ unlimited"}
                    </span>
                  </p>
                </div>
                <div className="rounded-xl bg-white p-3 border border-slate-200/80 shadow-xs">
                  <p className="text-xs font-medium text-slate-500">Discount Offered</p>
                  <p className="mt-1 font-heading text-2xl font-bold text-emerald-600">
                    {topbarDraft.discountPercent || 0}% OFF
                  </p>
                </div>
                <div className="rounded-xl bg-white p-3 border border-slate-200/80 shadow-xs">
                  <p className="text-xs font-medium text-slate-500">Banner Status</p>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <span
                      className={`inline-block size-2 rounded-full ${
                        topbarDraft.enabled ? "bg-emerald-500 animate-pulse" : "bg-slate-300"
                      }`}
                    />
                    <span className="font-heading text-sm font-bold text-slate-800">
                      {topbarDraft.enabled ? "Active Sitewide" : "Disabled"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Enable Switch */}
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Enable Promo Top Bar
                  </p>
                  <p className="text-xs text-slate-500">
                    Show announcement strip above the main navigation sitewide.
                  </p>
                </div>
                <label className="relative inline-flex cursor-pointer items-center">
                  <input
                    type="checkbox"
                    checked={topbarDraft.enabled}
                    disabled={!canManage}
                    onChange={(e) =>
                      setTopbarDraft((p) => ({ ...p, enabled: e.target.checked }))
                    }
                    className="peer sr-only"
                  />
                  <div className="peer h-6 w-11 rounded-full bg-slate-200 after:absolute after:top-0.5 after:left-0.5 after:h-5 after:w-5 after:rounded-full after:border after:border-slate-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-primary-600 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-hidden" />
                </label>
              </div>

              {/* Headline & Message */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Banner Headline" required>
                  <Input
                    required
                    value={topbarDraft.headline}
                    disabled={!canManage}
                    onChange={(e) =>
                      setTopbarDraft((p) => ({ ...p, headline: e.target.value }))
                    }
                    placeholder="e.g. Special Offer: 20% Off"
                  />
                </Field>

                <Field label="Discount Label Badge">
                  <Input
                    value={topbarDraft.discountLabel}
                    disabled={!canManage}
                    onChange={(e) =>
                      setTopbarDraft((p) => ({ ...p, discountLabel: e.target.value }))
                    }
                    placeholder="e.g. LIMITED TIME"
                  />
                </Field>
              </div>

              <Field label="Subtext / Details Message">
                <Input
                  value={topbarDraft.message}
                  disabled={!canManage}
                  onChange={(e) =>
                    setTopbarDraft((p) => ({ ...p, message: e.target.value }))
                  }
                  placeholder="e.g. Save 20% on all enterprise agile and scrum certifications."
                />
              </Field>

              {/* Code & Discount Rate */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Field label="Promo Code" required>
                  <Input
                    required
                    value={topbarDraft.code}
                    disabled={!canManage}
                    onChange={(e) =>
                      setTopbarDraft((p) => ({
                        ...p,
                        code: e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ""),
                      }))
                    }
                    placeholder="e.g. SAVE20"
                    className="font-mono font-bold uppercase tracking-wider"
                  />
                </Field>

                <Field label="Discount Percentage (%)" required>
                  <Input
                    type="number"
                    min={1}
                    max={100}
                    required
                    value={topbarDraft.discountPercent || ""}
                    disabled={!canManage}
                    onChange={(e) =>
                      setTopbarDraft((p) => ({
                        ...p,
                        discountPercent: Number(e.target.value) || 0,
                      }))
                    }
                    placeholder="e.g. 20"
                  />
                </Field>

                <Field label="CTA Button Label">
                  <Input
                    value={topbarDraft.ctaLabel}
                    disabled={!canManage}
                    onChange={(e) =>
                      setTopbarDraft((p) => ({ ...p, ctaLabel: e.target.value }))
                    }
                    placeholder="Claim offer"
                  />
                </Field>
              </div>

              {/* Dates & Max Limits */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Field label="Start Date & Time">
                  <Input
                    type="datetime-local"
                    min={todayDatetimeLocalMin()}
                    value={toDatetimeLocal(topbarDraft.startsAt)}
                    disabled={!canManage}
                    onChange={(e) =>
                      setTopbarDraft((p) => ({
                        ...p,
                        startsAt: e.target.value ? new Date(e.target.value).toISOString() : "",
                      }))
                    }
                  />
                </Field>

                <Field label="Expiry Date & Time">
                  <Input
                    type="datetime-local"
                    min={toDatetimeLocal(topbarDraft.startsAt) || todayDatetimeLocalMin()}
                    value={toDatetimeLocal(topbarDraft.expiresAt)}
                    disabled={!canManage}
                    onChange={(e) =>
                      setTopbarDraft((p) => ({
                        ...p,
                        expiresAt: e.target.value ? new Date(e.target.value).toISOString() : "",
                      }))
                    }
                  />
                </Field>

                <Field label="Max Redemptions" hint="0 = Unlimited">
                  <Input
                    type="number"
                    min={0}
                    value={topbarDraft.maxUses || ""}
                    disabled={!canManage}
                    onChange={(e) =>
                      setTopbarDraft((p) => ({
                        ...p,
                        maxUses: Number(e.target.value) || 0,
                      }))
                    }
                    placeholder="0 = Unlimited"
                  />
                </Field>

                <Field label="Used Count" hint="Auto-updated on orders">
                  <Input
                    value={`${topbarDraft.usedCount || 0} used`}
                    disabled
                    className="bg-slate-50 font-semibold text-slate-700"
                  />
                </Field>
              </div>

              {/* Live Preview Box */}
              <div className="rounded-xl border border-slate-200 bg-slate-900 p-3.5 text-white">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Live Topbar Banner Preview:
                </p>
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    {topbarDraft.discountLabel && (
                      <span className="rounded-sm bg-primary-500 px-1.5 py-0.5 text-[10px] font-bold text-white uppercase">
                        {topbarDraft.discountLabel}
                      </span>
                    )}
                    <span className="font-bold">{topbarDraft.headline || "Headline"}</span>
                    {topbarDraft.message && (
                      <span className="text-slate-300 hidden sm:inline">
                        — {topbarDraft.message}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-sm bg-white/10 px-2 py-0.5 font-mono font-bold text-primary-300">
                      {topbarDraft.code || "CODE"}
                    </span>
                    <span className="rounded-md bg-primary-600 px-2.5 py-1 text-xs font-bold text-white">
                      {topbarDraft.ctaLabel || "Claim offer"}
                    </span>
                  </div>
                </div>
              </div>

              {canManage && (
                <div className="flex justify-end pt-2">
                  <Button type="submit" loading={savingTopbar} className="cursor-pointer">
                    Save Top Bar Settings
                  </Button>
                </div>
              )}
            </form>
          )}
        </Card>
      )}

      {/* Editor Modal */}
      <CouponEditorModal
        open={editorOpen}
        coupon={editingCoupon}
        onClose={() => {
          setEditorOpen(false);
          setEditingCoupon(null);
        }}
        onSaved={refreshCoupons}
        onSave={handleSaveCoupon}
      />

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        open={confirmDialog.open}
        title="Delete this coupon?"
        description="This will deactivate the coupon and prevent any future checkouts from using it."
        confirmLabel="Delete Coupon"
        destructive
        loading={confirmDialog.loading}
        onConfirm={confirmDialog.confirm}
        onCancel={confirmDialog.cancel}
      />
    </div>
  );
}
