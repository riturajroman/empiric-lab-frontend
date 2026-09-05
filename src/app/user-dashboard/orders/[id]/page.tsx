"use client";

import { useEffect, useState } from "react";
import { use } from "react";
import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import { userOrders, type DashboardOrder } from "@/lib/user-dashboard-api";
import { getAccessToken } from "@/lib/auth-client";
import { Card, Spinner, EmptyState, Button } from "@/components/admin/ui";
import { errorMessage, useToast } from "@/components/admin/Toast";

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  PAID: "bg-green-100 text-green-700",
  FAILED: "bg-red-100 text-red-700",
  REFUNDED: "bg-slate-100 text-slate-600",
};

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const toast = useToast();
  const [order, setOrder] = useState<DashboardOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);

  async function downloadInvoice() {
    setDownloading(true);
    try {
      const token = getAccessToken();
      const res = await fetch(userOrders.invoiceUrl(id), {
        credentials: "include",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error("Could not download invoice.");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `invoice-${id.slice(0, 8)}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(errorMessage(err, "Could not download invoice."));
    } finally {
      setDownloading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await userOrders.get(id);
        if (!cancelled) setOrder(res);
      } catch (err) {
        if (!cancelled) setError(errorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <div>
      <Link
        href="/user-dashboard/orders"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-primary-700"
      >
        <ArrowLeft className="size-4" strokeWidth={2} />
        Back to Orders
      </Link>

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner />
        </div>
      ) : error || !order ? (
        <Card>
          <EmptyState message={error || "Order not found."} />
        </Card>
      ) : (
        <Card className="max-w-xl">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Order
              </p>
              <p className="mt-0.5 font-mono text-sm text-slate-700">
                {order.id}
              </p>
            </div>
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[order.status] ?? "bg-slate-100 text-slate-600"}`}
            >
              {order.status}
            </span>
          </div>

          <dl className="mt-6 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-slate-500">Course / item</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">
                {order.courseTitle ||
                  (order.itemType === "COURSE" ? "Course" : "Webinar")}
              </dd>
            </div>
            {order.categoryName ? (
              <div>
                <dt className="text-slate-500">Category</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {order.categoryName}
                </dd>
              </div>
            ) : null}
            {order.batchLabel ? (
              <div>
                <dt className="text-slate-500">Batch dates</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {order.batchLabel}
                </dd>
              </div>
            ) : null}
            {order.timeRange ? (
              <div>
                <dt className="text-slate-500">Timings</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {order.timeRange}
                </dd>
              </div>
            ) : null}
            {order.modeLabel ? (
              <div>
                <dt className="text-slate-500">Mode</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {order.modeLabel}
                </dd>
              </div>
            ) : null}
            {order.batchTypeLabel ? (
              <div>
                <dt className="text-slate-500">Batch type</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {order.batchTypeLabel}
                </dd>
              </div>
            ) : null}
            {order.trainerName ? (
              <div>
                <dt className="text-slate-500">Trainer</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {order.trainerName}
                </dd>
              </div>
            ) : null}
            <div>
              <dt className="text-slate-500">Quantity</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">
                {order.quantity ?? 1}
              </dd>
            </div>
            {order.unitPrice ? (
              <div>
                <dt className="text-slate-500">Unit rate</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  ₹ {Number(order.unitPrice).toLocaleString("en-IN")}
                </dd>
              </div>
            ) : null}
            {order.customDiscount && Number(order.customDiscount) > 0 ? (
              <>
                <div>
                  <dt className="text-slate-500">Course fee (Standard)</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">
                    ₹{" "}
                    {Number(
                      order.originalSubtotal ??
                        Number(
                          order.originalUnitPrice || order.unitPrice || 0,
                        ) * (order.quantity || 1),
                    ).toLocaleString("en-IN")}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">
                    Special Discount / Concession
                  </dt>
                  <dd className="mt-0.5 font-semibold text-emerald-600">
                    −₹ {Number(order.customDiscount).toLocaleString("en-IN")}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Subtotal</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">
                    ₹{" "}
                    {Number(order.taxableAmount ?? order.amount).toLocaleString(
                      "en-IN",
                    )}
                  </dd>
                </div>
              </>
            ) : order.earlyBirdActive &&
              order.earlyBirdDiscount &&
              Number(order.earlyBirdDiscount) > 0 ? (
              <>
                <div>
                  <dt className="text-slate-500">Course fee (Standard)</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">
                    ₹{" "}
                    {Number(
                      order.originalSubtotal ??
                        Number(
                          order.originalUnitPrice || order.unitPrice || 0,
                        ) * (order.quantity || 1),
                    ).toLocaleString("en-IN")}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">🔥 Early Bird Discount</dt>
                  <dd className="mt-0.5 font-semibold text-emerald-600">
                    −₹ {Number(order.earlyBirdDiscount).toLocaleString("en-IN")}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Subtotal</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">
                    ₹{" "}
                    {Number(
                      order.subtotal ??
                        Number(order.unitPrice || 0) * (order.quantity || 1),
                    ).toLocaleString("en-IN")}
                  </dd>
                </div>
              </>
            ) : order.subtotal || order.unitPrice ? (
              <div>
                <dt className="text-slate-500">Course fee (Subtotal)</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  ₹{" "}
                  {Number(
                    order.subtotal ??
                      Number(order.unitPrice || 0) * (order.quantity || 1),
                  ).toLocaleString("en-IN")}
                </dd>
              </div>
            ) : null}
            {order.couponCode ? (
              <div>
                <dt className="text-slate-500">Coupon</dt>
                <dd className="mt-0.5 font-semibold text-green-700">
                  {order.couponCode}
                  {order.discountAmount
                    ? ` (−₹${Number(order.discountAmount).toLocaleString("en-IN")})`
                    : ""}
                </dd>
              </div>
            ) : null}
            {!order.noGst && Number(order.taxAmount ?? 0) > 0 ? (
              <div>
                <dt className="text-slate-500">GST ({order.gstRate ?? 18}%)</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  +₹ {Number(order.taxAmount).toLocaleString("en-IN")}
                  <span className="ml-1.5 rounded bg-slate-100 px-1 py-0.5 text-[10px] font-medium text-slate-500">
                    SAC 999293
                  </span>
                </dd>
              </div>
            ) : null}
            <div>
              <dt className="text-slate-500">Total amount paid</dt>
              <dd className="mt-0.5 font-heading text-lg font-bold text-[#0B1B33]">
                ₹ {Number(order.amount).toLocaleString("en-IN")}{" "}
                {order.currency}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Payment ref</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">
                {order.gatewayRefId ?? "—"}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Placed on</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">
                {new Date(order.createdAt).toLocaleString("en-IN", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </dd>
            </div>
            {order.companyName ? (
              <div>
                <dt className="text-slate-500">Company</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {order.companyName}
                </dd>
              </div>
            ) : null}
            {order.customerGstin ? (
              <div>
                <dt className="text-slate-500">Customer GSTIN</dt>
                <dd className="mt-0.5 font-mono font-semibold uppercase text-slate-900">
                  {order.customerGstin}
                </dd>
              </div>
            ) : null}
            {order.invoiceNumber ? (
              <div>
                <dt className="text-slate-500">Invoice</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {order.invoiceNumber}
                </dd>
              </div>
            ) : null}
          </dl>

          {order.status === "PAID" || order.status === "REFUNDED" ? (
            <Button
              className="mt-6"
              loading={downloading}
              onClick={() => void downloadInvoice()}
            >
              <Download className="size-4" /> Download invoice PDF
            </Button>
          ) : null}

          {order.status === "REFUNDED" ? (
            <p className="mt-6 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
              This order was refunded — access to the associated course/webinar
              has been revoked.
            </p>
          ) : null}
        </Card>
      )}
    </div>
  );
}
