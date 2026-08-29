"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import { ChevronDown, Download, RotateCcw, Trash2 } from "lucide-react";
import { adminOrders, type AdminOrder } from "@/lib/admin-api";
import { getAccessToken } from "@/lib/auth-client";
import {
  Button,
  EmptyState,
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

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  PAID: "bg-green-100 text-green-700",
  FAILED: "bg-red-100 text-red-700",
  REFUNDED: "bg-slate-100 text-slate-600",
  CANCELED: "bg-orange-100 text-orange-700",
};

type DatePreset =
  | "all"
  | "hour"
  | "day"
  | "week"
  | "month"
  | "3month"
  | "6month"
  | "year";

const DATE_PRESETS: { value: DatePreset; label: string }[] = [
  { value: "all", label: "All time" },
  { value: "hour", label: "Past hour" },
  { value: "day", label: "Today / last 24h" },
  { value: "week", label: "Last 7 days" },
  { value: "month", label: "Last 30 days" },
  { value: "3month", label: "Last 3 months" },
  { value: "6month", label: "Last 6 months" },
  { value: "year", label: "Last 12 months" },
];

const STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "PENDING", label: "Pending" },
  { value: "PAID", label: "Paid" },
  { value: "FAILED", label: "Failed" },
  { value: "CANCELED", label: "Canceled" },
  { value: "REFUNDED", label: "Refunded" },
];

function createdAfterForPreset(preset: DatePreset): string | undefined {
  if (preset === "all") return undefined;
  const now = Date.now();
  const hour = 60 * 60 * 1000;
  const day = 24 * hour;
  const map: Record<Exclude<DatePreset, "all">, number> = {
    hour,
    day,
    week: 7 * day,
    month: 30 * day,
    "3month": 90 * day,
    "6month": 180 * day,
    year: 365 * day,
  };
  return new Date(now - map[preset]).toISOString();
}

function money(currency: string, n: number | undefined | null) {
  const amount = Number(n ?? 0);
  return `${currency || "INR"} ${amount.toLocaleString("en-IN")}`;
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value?: string | number | null;
}) {
  if (value === undefined || value === null || value === "") return null;
  return (
    <div className="grid grid-cols-[120px_minmax(0,1fr)] gap-2 text-sm sm:grid-cols-[140px_minmax(0,1fr)]">
      <dt className="font-medium text-slate-500">{label}</dt>
      <dd className="min-w-0 wrap-break-word text-slate-800">{value}</dd>
    </div>
  );
}

function downloadCsv(filename: string, rows: Record<string, string>[]) {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]!);
  const escape = (v: string) => {
    const s = v ?? "";
    if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  };
  const body = [
    headers.join(","),
    ...rows.map((r) => headers.map((h) => escape(r[h] ?? "")).join(",")),
  ].join("\r\n");
  const blob = new Blob(["\uFEFF" + body], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function orderExportRows(orders: AdminOrder[]): Record<string, string>[] {
  return orders.map((o) => ({
    "Order ID": o.id,
    Invoice: o.invoiceNumber || "",
    Status: o.status,
    Customer: o.user?.name || "",
    Email: o.user?.email || "",
    Phone: o.user?.phone || "",
    Company: o.companyName || o.user?.company || "",
    "Customer GSTIN": o.customerGstin || "",
    Course: o.courseTitle || "",
    Category: o.categoryName || "",
    "Batch dates": o.batchLabel || "",
    Timings: o.timeRange || "",
    Mode: o.modeLabel || "",
    Trainer: o.trainerName || "",
    Quantity: String(o.quantity ?? 1),
    "Unit price": String(o.unitPrice ?? ""),
    Subtotal: String(
      o.subtotal ?? (Number(o.unitPrice || 0) * (o.quantity || 1) || ""),
    ),
    Discount: String(o.discountAmount ?? ""),
    Coupon: o.couponCode || "",
    "GST (18%)": String(o.taxAmount ?? ""),
    "Total Amount": String(o.amount ?? ""),
    Currency: o.currency || "INR",
    Gateway: (o.gatewayProvider as string) || "",
    "Payment ref": (o.gatewayRefId as string) || "",
    Placed: new Date(o.createdAt).toISOString(),
  }));
}

export default function AdminOrdersPage() {
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";
  const confirmDialog = useConfirm();

  const [items, setItems] = useState<AdminOrder[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [datePreset, setDatePreset] = useState<DatePreset>("all");
  const [showTrash, setShowTrash] = useState(false);
  const [confirmKind, setConfirmKind] = useState<"trash" | "permanent">(
    "trash",
  );
  const [actingId, setActingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const pageSize = 20;

  const createdAfter = useMemo(
    () => createdAfterForPreset(datePreset),
    [datePreset],
  );
  const listParams = useMemo(
    () => ({
      status: status || undefined,
      createdAfter,
      includeDeleted: showTrash || undefined,
    }),
    [status, createdAfter, showTrash],
  );

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await adminOrders.list({ page, pageSize, ...listParams });
        if (cancelled) return;
        setItems(res.items);
        setTotal(res.total);
        setSelectedIds(new Set());
        setExpandedId(null);
      } catch (err) {
        if (!cancelled)
          toast.error(errorMessage(err, "Could not load orders."));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, listParams]);

  const allPageSelected =
    items.length > 0 && items.every((o) => selectedIds.has(o.id));

  function toggleSelectAll() {
    if (allPageSelected) {
      setSelectedIds(new Set());
      return;
    }
    setSelectedIds(new Set(items.map((o) => o.id)));
  }

  function toggleOne(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function fetchFilteredOrders() {
    const pageSizeExport = 5000;
    const first = await adminOrders.list({
      page: 1,
      pageSize: pageSizeExport,
      ...listParams,
    });
    if (first.total <= first.items.length) return first.items;
    const pages = Math.ceil(first.total / pageSizeExport);
    const rest: AdminOrder[] = [...first.items];
    for (let p = 2; p <= pages; p++) {
      const res = await adminOrders.list({
        page: p,
        pageSize: pageSizeExport,
        ...listParams,
      });
      rest.push(...res.items);
    }
    return rest;
  }

  async function exportOrders(scope: "filtered" | "selected") {
    setExporting(true);
    try {
      let orders: AdminOrder[] = [];
      if (scope === "selected") {
        if (selectedIds.size === 0) {
          toast.error("Select at least one order to export.");
          return;
        }
        orders = items.filter((o) => selectedIds.has(o.id));
      } else {
        orders = await fetchFilteredOrders();
      }
      if (orders.length === 0) {
        toast.error("No orders to export for this filter.");
        return;
      }
      const stamp = new Date().toISOString().slice(0, 10);
      const label =
        scope === "selected"
          ? "selected"
          : datePreset === "all"
            ? "all"
            : datePreset;
      downloadCsv(
        `empiriclab-orders-${label}-${stamp}.csv`,
        orderExportRows(orders),
      );
      toast.success(
        `Exported ${orders.length} order${orders.length === 1 ? "" : "s"}.`,
      );
    } catch (err) {
      toast.error(errorMessage(err, "Export failed."));
    } finally {
      setExporting(false);
    }
  }

  async function downloadInvoice(order: AdminOrder) {
    setActingId(order.id);
    try {
      const token = getAccessToken();
      const res = await fetch(adminOrders.invoiceUrl(order.id), {
        credentials: "include",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error("Could not download invoice.");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `invoice-${order.invoiceNumber || order.id.slice(0, 8)}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(errorMessage(err, "Could not download invoice."));
    } finally {
      setActingId(null);
    }
  }

  function confirmDelete(order: AdminOrder) {
    const permanent = Boolean(order.deletedAt) || showTrash;
    setConfirmKind(permanent ? "permanent" : "trash");
    confirmDialog.ask(async () => {
      setActingId(order.id);
      try {
        if (permanent) await adminOrders.permanentDelete(order.id);
        else await adminOrders.remove(order.id);
        setItems((prev) => prev.filter((o) => o.id !== order.id));
        setTotal((t) => Math.max(0, t - 1));
        setSelectedIds((prev) => {
          const next = new Set(prev);
          next.delete(order.id);
          return next;
        });
        if (expandedId === order.id) setExpandedId(null);
        toast.success(
          permanent ? "Order permanently deleted." : "Moved to trash.",
        );
      } catch (err) {
        toast.error(
          errorMessage(
            err,
            permanent
              ? "Could not permanently delete order."
              : "Could not move order to trash.",
          ),
        );
      } finally {
        setActingId(null);
      }
    });
  }

  async function restoreOrder(order: AdminOrder) {
    setActingId(order.id);
    try {
      await adminOrders.restore(order.id);
      setItems((prev) => prev.filter((o) => o.id !== order.id));
      setTotal((t) => Math.max(0, t - 1));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(order.id);
        return next;
      });
      if (expandedId === order.id) setExpandedId(null);
      toast.success("Order restored.");
    } catch (err) {
      toast.error(errorMessage(err, "Could not restore order."));
    } finally {
      setActingId(null);
    }
  }

  async function bulkDelete() {
    const ids = [...selectedIds];
    if (ids.length === 0) return;
    const permanent = showTrash;
    setConfirmKind(permanent ? "permanent" : "trash");
    confirmDialog.ask(async () => {
      setActingId("bulk");
      try {
        await Promise.all(
          ids.map((id) =>
            permanent
              ? adminOrders.permanentDelete(id)
              : adminOrders.remove(id),
          ),
        );
        setItems((prev) => prev.filter((o) => !selectedIds.has(o.id)));
        setTotal((t) => Math.max(0, t - ids.length));
        setSelectedIds(new Set());
        toast.success(
          permanent
            ? `Permanently deleted ${ids.length} order${ids.length === 1 ? "" : "s"}.`
            : `Moved ${ids.length} order${ids.length === 1 ? "" : "s"} to trash.`,
        );
      } catch (err) {
        toast.error(
          errorMessage(
            err,
            permanent ? "Bulk permanent delete failed." : "Bulk delete failed.",
          ),
        );
      } finally {
        setActingId(null);
      }
    });
  }

  async function bulkRestore() {
    const ids = [...selectedIds];
    if (ids.length === 0) return;
    setActingId("bulk");
    try {
      await Promise.all(ids.map((id) => adminOrders.restore(id)));
      setItems((prev) => prev.filter((o) => !selectedIds.has(o.id)));
      setTotal((t) => Math.max(0, t - ids.length));
      setSelectedIds(new Set());
      toast.success(
        `Restored ${ids.length} order${ids.length === 1 ? "" : "s"}.`,
      );
    } catch (err) {
      toast.error(errorMessage(err, "Bulk restore failed."));
    } finally {
      setActingId(null);
    }
  }

  return (
    <div className="min-w-0">
      <PageHeader
        title="Orders"
        description="Filter, export, and manage course purchases. Refunds are handled manually."
        actions={
          <Button
            variant="secondary"
            loading={exporting}
            onClick={() => void exportOrders("filtered")}
          >
            <Download className="size-4" /> Export CSV
          </Button>
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <Select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="w-full sm:min-w-48 sm:flex-1"
        >
          {STATUS_OPTIONS.map((o) => (
            <option key={o.value || "all"} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
        <Select
          value={datePreset}
          onChange={(e) => {
            setDatePreset(e.target.value as DatePreset);
            setPage(1);
          }}
          className="w-full sm:min-w-48 sm:flex-1"
        >
          {DATE_PRESETS.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </Select>
        <label className="flex shrink-0 cursor-pointer items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={showTrash}
            onChange={(e) => {
              setShowTrash(e.target.checked);
              setPage(1);
            }}
            className="size-4 cursor-pointer rounded border-slate-300 text-primary-700"
          />
          Show trash
        </label>
      </div>

      {selectedIds.size > 0 ? (
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5">
          <p className="mr-auto text-sm font-semibold text-slate-700">
            {selectedIds.size} selected
          </p>
          <Button
            variant="secondary"
            loading={exporting}
            onClick={() => void exportOrders("selected")}
          >
            <Download className="size-4" /> Export selected
          </Button>
          {canManage ? (
            showTrash ? (
              <>
                <Button
                  variant="secondary"
                  loading={actingId === "bulk"}
                  onClick={() => void bulkRestore()}
                >
                  <RotateCcw className="size-4" /> Restore selected
                </Button>
                <Button
                  variant="danger"
                  loading={actingId === "bulk"}
                  onClick={() => void bulkDelete()}
                >
                  <Trash2 className="size-4" /> Delete forever
                </Button>
              </>
            ) : (
              <Button
                variant="danger"
                loading={actingId === "bulk"}
                onClick={() => void bulkDelete()}
              >
                <Trash2 className="size-4" /> Delete selected
              </Button>
            )
          ) : null}
        </div>
      ) : null}

      <div className="min-w-0 max-w-full overflow-hidden">
        <Table>
          <Thead>
            <tr>
              <Th className="w-10">
                <input
                  type="checkbox"
                  checked={allPageSelected}
                  onChange={toggleSelectAll}
                  aria-label="Select all on page"
                  className="cursor-pointer"
                />
              </Th>
              <Th>Customer / Course</Th>
              <Th className="hidden md:table-cell">Batch</Th>
              <Th>Amount</Th>
              <Th>Status</Th>
              <Th className="hidden sm:table-cell">Placed</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </Thead>
          <tbody>
            {loading ? (
              <LoadingRow colSpan={7} />
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={7}>
                  <EmptyState
                    message={
                      showTrash
                        ? "Trash is empty."
                        : "No orders match this filter."
                    }
                  />
                </td>
              </tr>
            ) : (
              items.map((order) => {
                const u = order.user;
                const open = expandedId === order.id;
                const batchBits = [
                  order.batchLabel,
                  order.timeRange,
                  order.modeLabel,
                ].filter(Boolean);
                return (
                  <Fragment key={order.id}>
                    <Tr>
                      <Td>
                        <input
                          type="checkbox"
                          checked={selectedIds.has(order.id)}
                          onChange={() => toggleOne(order.id)}
                          aria-label={`Select order ${order.id}`}
                          className="cursor-pointer"
                        />
                      </Td>
                      <Td className="max-w-55">
                        <p className="truncate font-semibold text-slate-900">
                          {order.courseTitle || order.itemType}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {u?.name || "Customer"}
                          {u?.email ? ` · ${u.email}` : ""}
                        </p>
                      </Td>
                      <Td className="hidden max-w-45 text-xs text-slate-600 md:table-cell">
                        <p className="truncate">
                          {batchBits.length ? batchBits.join(" · ") : "—"}
                        </p>
                      </Td>
                      <Td className="whitespace-nowrap text-slate-600">
                        <p>{money(order.currency, order.amount)}</p>
                        {order.couponCode ? (
                          <p className="text-xs text-slate-400">
                            {order.couponCode}
                          </p>
                        ) : null}
                      </Td>
                      <Td>
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[order.status] ?? "bg-slate-100 text-slate-600"}`}
                        >
                          {order.status}
                        </span>
                      </Td>
                      <Td className="hidden whitespace-nowrap text-xs text-slate-500 sm:table-cell">
                        {new Date(order.createdAt).toLocaleString()}
                      </Td>
                      <Td className="text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            onClick={() =>
                              setExpandedId(open ? null : order.id)
                            }
                          >
                            <ChevronDown
                              className={`size-3.5 transition ${open ? "rotate-180" : ""}`}
                            />
                            Details
                          </Button>
                          {order.status === "PAID" ||
                          order.status === "REFUNDED" ? (
                            <Button
                              variant="ghost"
                              loading={actingId === order.id}
                              onClick={() => void downloadInvoice(order)}
                            >
                              <Download className="size-3.5" /> Invoice
                            </Button>
                          ) : null}
                          {canManage ? (
                            showTrash ? (
                              <>
                                <Button
                                  variant="ghost"
                                  loading={actingId === order.id}
                                  onClick={() => void restoreOrder(order)}
                                >
                                  <RotateCcw className="size-3.5" /> Restore
                                </Button>
                                <Button
                                  variant="ghost"
                                  loading={actingId === order.id}
                                  onClick={() => confirmDelete(order)}
                                >
                                  <Trash2 className="size-3.5 text-red-600" />
                                </Button>
                              </>
                            ) : (
                              <Button
                                variant="ghost"
                                loading={actingId === order.id}
                                onClick={() => confirmDelete(order)}
                              >
                                <Trash2 className="size-3.5 text-red-600" />
                              </Button>
                            )
                          ) : null}
                        </div>
                      </Td>
                    </Tr>
                    {open ? (
                      <tr>
                        <td colSpan={7} className="bg-slate-50 px-4 py-4">
                          <dl className="grid gap-2 sm:grid-cols-2">
                            <DetailRow label="Order ID" value={order.id} />
                            <DetailRow
                              label="Invoice #"
                              value={order.invoiceNumber}
                            />
                            <DetailRow label="Customer" value={u?.name} />
                            <DetailRow label="Email" value={u?.email} />
                            <DetailRow label="Phone" value={u?.phone} />
                            <DetailRow
                              label="Company"
                              value={order.companyName || u?.company}
                            />
                            <DetailRow
                              label="Customer GSTIN"
                              value={order.customerGstin}
                            />
                            <DetailRow
                              label="Course"
                              value={order.courseTitle}
                            />
                            <DetailRow
                              label="Category"
                              value={order.categoryName}
                            />
                            <DetailRow
                              label="Batch dates"
                              value={order.batchLabel}
                            />
                            <DetailRow
                              label="Timings"
                              value={order.timeRange}
                            />
                            <DetailRow label="Mode" value={order.modeLabel} />
                            <DetailRow
                              label="Trainer"
                              value={order.trainerName}
                            />
                            <DetailRow
                              label="Quantity"
                              value={order.quantity}
                            />
                            {order.earlyBirdActive &&
                            order.earlyBirdDiscount &&
                            Number(order.earlyBirdDiscount) > 0 ? (
                              <>
                                <DetailRow
                                  label="Course fee (Standard)"
                                  value={money(
                                    order.currency,
                                    order.originalSubtotal ??
                                      Number(
                                        order.originalUnitPrice ||
                                          order.unitPrice ||
                                          0,
                                      ) * (order.quantity || 1),
                                  )}
                                />
                                <DetailRow
                                  label="🔥 Early bird discount"
                                  value={`-${money(order.currency, order.earlyBirdDiscount)}`}
                                />
                                <DetailRow
                                  label="Course fee (Subtotal)"
                                  value={
                                    order.unitPrice
                                      ? money(
                                          order.currency,
                                          Number(order.unitPrice) *
                                            (order.quantity || 1),
                                        )
                                      : null
                                  }
                                />
                              </>
                            ) : (
                              <DetailRow
                                label="Course fee"
                                value={
                                  order.unitPrice
                                    ? money(
                                        order.currency,
                                        Number(order.unitPrice) *
                                          (order.quantity || 1),
                                      )
                                    : null
                                }
                              />
                            )}
                            <DetailRow
                              label="Coupon discount"
                              value={
                                order.discountAmount
                                  ? `-${money(order.currency, order.discountAmount)}`
                                  : null
                              }
                            />
                            <DetailRow
                              label="Coupon"
                              value={order.couponCode}
                            />
                            <DetailRow
                              label="GST (18%)"
                              value={
                                order.taxAmount
                                  ? money(order.currency, order.taxAmount)
                                  : null
                              }
                            />
                            <DetailRow
                              label="Total paid"
                              value={money(order.currency, order.amount)}
                            />
                            <DetailRow
                              label="Gateway"
                              value={order.gatewayProvider ?? undefined}
                            />
                            <DetailRow
                              label="Payment ref"
                              value={order.gatewayRefId ?? undefined}
                            />
                            <DetailRow
                              label="Placed"
                              value={new Date(order.createdAt).toLocaleString()}
                            />
                          </dl>
                        </td>
                      </tr>
                    ) : null}
                  </Fragment>
                );
              })
            )}
          </tbody>
        </Table>
      </div>

      <Pagination
        page={page}
        pageSize={pageSize}
        total={total}
        onPageChange={setPage}
      />

      <ConfirmDialog
        open={confirmDialog.open}
        title={
          confirmKind === "permanent"
            ? "Permanently delete order?"
            : "Move order to trash?"
        }
        description={
          confirmKind === "permanent"
            ? "This removes the order, its enrollments, and related certificates from the database. This cannot be undone."
            : "The order will be hidden from the list and can be restored later from trash."
        }
        confirmLabel={
          confirmKind === "permanent" ? "Delete forever" : "Move to trash"
        }
        destructive
        loading={confirmDialog.loading}
        onConfirm={confirmDialog.confirm}
        onCancel={confirmDialog.cancel}
      />
    </div>
  );
}
