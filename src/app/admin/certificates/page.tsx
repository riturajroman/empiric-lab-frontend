"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { adminCertificates, type AdminCertificate } from "@/lib/admin-api";
import { Button, Card, EmptyState, Field, Input, LoadingRow, PageHeader, Pagination, Table, Td, Th, Thead, Tr } from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";

export default function AdminCertificatesPage() {
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";
  const [items, setItems] = useState<AdminCertificate[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [enrollmentId, setEnrollmentId] = useState("");
  const [issuing, setIssuing] = useState(false);
  const pageSize = 20;

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await adminCertificates.list({ page, pageSize });
        if (cancelled) return;
        setItems(res.items);
        setTotal(res.total);
      } catch (err) {
        if (!cancelled) toast.error(errorMessage(err, "Could not load certificates."));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  async function handleIssue(e: React.FormEvent) {
    e.preventDefault();
    if (!enrollmentId) return;
    setIssuing(true);
    try {
      const cert = await adminCertificates.issue(enrollmentId);
      setItems((prev) => [cert, ...prev]);
      setEnrollmentId("");
      toast.success("Certificate issued.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setIssuing(false);
    }
  }

  return (
    <div>
      <PageHeader title="Certificates" description="Issued on course completion; can also be issued manually by enrollment ID." />

      {canManage ? (
        <Card className="mb-6">
          <h3 className="font-heading text-sm font-bold text-slate-900">Issue a certificate manually</h3>
          <form className="mt-3 flex items-end gap-2" onSubmit={handleIssue}>
            <Field label="Enrollment ID" className="flex-1">
              <Input value={enrollmentId} onChange={(e) => setEnrollmentId(e.target.value)} placeholder="Enrollment UUID" />
            </Field>
            <Button type="submit" loading={issuing}>
              <Plus className="size-4" /> Issue
            </Button>
          </form>
        </Card>
      ) : null}

      <Table>
        <Thead>
          <tr>
            <Th>Certificate #</Th>
            <Th>User</Th>
            <Th>Course</Th>
            <Th>Issued</Th>
          </tr>
        </Thead>
        <tbody>
          {loading ? (
            <LoadingRow colSpan={4} />
          ) : items.length === 0 ? (
            <tr>
              <td colSpan={4}>
                <EmptyState message="No certificates issued yet." />
              </td>
            </tr>
          ) : (
            items.map((cert) => (
              <Tr key={cert.id}>
                <Td className="font-semibold text-slate-900">{cert.certificateNumber}</Td>
                <Td className="text-xs text-slate-500">{cert.userId}</Td>
                <Td className="text-xs text-slate-500">{(cert.courseId as string) ?? "—"}</Td>
                <Td className="whitespace-nowrap text-xs text-slate-500">{new Date(cert.issuedAt).toLocaleDateString()}</Td>
              </Tr>
            ))
          )}
        </tbody>
      </Table>

      <Pagination page={page} pageSize={pageSize} total={total} onPageChange={setPage} />
    </div>
  );
}
