"use client";

import { useEffect, useState } from "react";
import { use } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { userOrders, type DashboardOrder } from "@/lib/user-dashboard-api";
import { Card, Spinner, EmptyState } from "@/components/admin/ui";
import { errorMessage } from "@/components/admin/Toast";

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  PAID: "bg-green-100 text-green-700",
  FAILED: "bg-red-100 text-red-700",
  REFUNDED: "bg-slate-100 text-slate-600",
};

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [order, setOrder] = useState<DashboardOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
      <Link href="/user-dashboard/orders" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-primary-700">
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
              <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Order</p>
              <p className="mt-0.5 font-mono text-sm text-slate-700">{order.id}</p>
            </div>
            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[order.status] ?? "bg-slate-100 text-slate-600"}`}>
              {order.status}
            </span>
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-slate-500">Item Type</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">{order.itemType === "COURSE" ? "Course" : "Webinar"}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Amount</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">
                ₹ {Number(order.amount).toLocaleString("en-IN")} {order.currency}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Payment Provider</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">{order.gatewayProvider ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Placed On</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">{new Date(order.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</dd>
            </div>
          </dl>

          {order.status === "REFUNDED" ? (
            <p className="mt-6 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
              This order was refunded — access to the associated course/webinar has been revoked.
            </p>
          ) : null}
        </Card>
      )}
    </div>
  );
}
