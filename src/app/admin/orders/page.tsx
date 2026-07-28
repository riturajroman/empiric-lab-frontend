"use client";

import { useEffect, useState } from "react";
import { adminOrders, type AdminOrder } from "@/lib/admin-api";
import { Button, EmptyState, LoadingRow, PageHeader, Pagination, Select, Table, Td, Th, Thead, Tr } from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { useConfirm, ConfirmDialog } from "@/components/admin/ConfirmDialog";

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  PAID: "bg-green-100 text-green-700",
  FAILED: "bg-red-100 text-red-700",
  REFUNDED: "bg-slate-100 text-slate-600",
};

export default function AdminOrdersPage() {
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";
  const [items, setItems] = useState<AdminOrder[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [actingId, setActingId] = useState<string | null>(null);
  const confirmDialog = useConfirm();
  const pageSize = 20;

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await adminOrders.list({ page, pageSize, status: status || undefined });
        if (cancelled) return;
        setItems(res.items);
        setTotal(res.total);
      } catch (err) {
        if (!cancelled) toast.error(errorMessage(err, "Could not load orders."));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, status]);

  function handleRefund(order: AdminOrder) {
    confirmDialog.ask(async () => {
      setActingId(order.id);
      try {
        const updated = await adminOrders.refund(order.id);
        setItems((prev) => prev.map((o) => (o.id === order.id ? updated : o)));
        toast.success("Order refunded. Linked enrollments have been revoked.");
      } catch (err) {
        toast.error(errorMessage(err));
      } finally {
        setActingId(null);
      }
    });
  }

  return (
    <div>
      <PageHeader title="Orders" description="Course and webinar purchases, payment-gateway-agnostic." />

      <div className="mb-4">
        <Select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="w-auto"
        >
          <option value="">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="PAID">Paid</option>
          <option value="FAILED">Failed</option>
          <option value="REFUNDED">Refunded</option>
        </Select>
      </div>

      <Table>
        <Thead>
          <tr>
            <Th>Item</Th>
            <Th>Amount</Th>
            <Th>Status</Th>
            <Th>Placed</Th>
            {canManage ? <Th className="text-right">Actions</Th> : null}
          </tr>
        </Thead>
        <tbody>
          {loading ? (
            <LoadingRow colSpan={canManage ? 5 : 4} />
          ) : items.length === 0 ? (
            <tr>
              <td colSpan={canManage ? 5 : 4}>
                <EmptyState message="No orders yet." />
              </td>
            </tr>
          ) : (
            items.map((order) => (
              <Tr key={order.id}>
                <Td className="font-semibold text-slate-900">
                  {order.itemType}
                  <p className="text-xs font-normal text-slate-400">{order.itemId}</p>
                </Td>
                <Td className="text-slate-600">
                  {order.currency} {order.amount}
                </Td>
                <Td>
                  <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[order.status] ?? "bg-slate-100 text-slate-600"}`}>{order.status}</span>
                </Td>
                <Td className="whitespace-nowrap text-xs text-slate-500">{new Date(order.createdAt).toLocaleString()}</Td>
                {canManage ? (
                  <Td className="text-right">
                    {order.status === "PAID" ? (
                      <Button variant="ghost" loading={actingId === order.id} onClick={() => handleRefund(order)}>
                        Refund
                      </Button>
                    ) : null}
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
        title="Refund this order?"
        description="This revokes the associated enrollment(s) and marks the order as refunded. This cannot be undone from here."
        confirmLabel="Refund"
        destructive
        loading={confirmDialog.loading}
        onConfirm={confirmDialog.confirm}
        onCancel={confirmDialog.cancel}
      />
    </div>
  );
}
