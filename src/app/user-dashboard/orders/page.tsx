"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { userOrders, type DashboardOrder } from "@/lib/user-dashboard-api";
import { Card, PageHeader, Spinner, EmptyState, Table, Thead, Th, Td, Tr } from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  PAID: "bg-green-100 text-green-700",
  FAILED: "bg-red-100 text-red-700",
  REFUNDED: "bg-slate-100 text-slate-600",
};

export default function MyOrdersPage() {
  const toast = useToast();
  const [orders, setOrders] = useState<DashboardOrder[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await userOrders.mine();
        if (!cancelled) setOrders(res);
      } catch (err) {
        if (!cancelled) toast.error(errorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <PageHeader title="Orders" description="Your course and webinar purchase history." />

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner />
        </div>
      ) : !orders || orders.length === 0 ? (
        <Card>
          <EmptyState message="You haven't placed any orders yet." />
        </Card>
      ) : (
        <Table>
          <Thead>
            <tr>
              <Th>Item</Th>
              <Th>Amount</Th>
              <Th>Status</Th>
              <Th>Date</Th>
              <Th>{null}</Th>
            </tr>
          </Thead>
          <tbody>
            {orders.map((order) => (
              <Tr key={order.id}>
                <Td className="font-medium text-slate-900">{order.itemType === "COURSE" ? "Course" : "Webinar"}</Td>
                <Td>₹ {Number(order.amount).toLocaleString("en-IN")}</Td>
                <Td>
                  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[order.status] ?? "bg-slate-100 text-slate-600"}`}>
                    {order.status}
                  </span>
                </Td>
                <Td className="text-slate-500">{new Date(order.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}</Td>
                <Td>
                  <Link href={`/user-dashboard/orders/${order.id}`} className="text-sm font-semibold text-primary-700 hover:underline">
                    View
                  </Link>
                </Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
}
