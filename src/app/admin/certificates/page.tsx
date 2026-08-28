"use client";

import { useEffect, useState } from "react";
import { ExternalLink, FileUp, Search, UserRound } from "lucide-react";
import {
  adminCertificates,
  adminUsers,
  type AdminCertificate,
  type AdminMediaAsset,
  type AdminUserRow,
} from "@/lib/admin-api";
import { MediaPickerField } from "@/components/admin/MediaPickerField";
import {
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  LoadingRow,
  PageHeader,
  Pagination,
  Table,
  Td,
  Th,
  Thead,
  Tr,
} from "@/components/admin/ui";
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
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [selectedMedia, setSelectedMedia] = useState<AdminMediaAsset | null>(null);
  const [selectedUser, setSelectedUser] = useState<AdminUserRow | null>(null);

  const [userQuery, setUserQuery] = useState("");
  const [userResults, setUserResults] = useState<AdminUserRow[]>([]);
  const [searchingUsers, setSearchingUsers] = useState(false);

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

  useEffect(() => {
    if (!canManage) return;
    const q = userQuery.trim();
    if (q.length < 2) {
      const clearTimer = window.setTimeout(() => setUserResults([]), 0);
      return () => window.clearTimeout(clearTimer);
    }
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setSearchingUsers(true);
      try {
        const res = await adminUsers.list({
          page: 1,
          pageSize: 8,
          search: q,
          status: "active",
          role: "ALL",
        });
        if (!cancelled) setUserResults(res.items);
      } catch {
        if (!cancelled) setUserResults([]);
      } finally {
        if (!cancelled) setSearchingUsers(false);
      }
    }, 280);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [userQuery, canManage]);

  async function handleAssign(e: React.FormEvent) {
    e.preventDefault();
    if (!canManage) return;
    if (!selectedUser) {
      toast.error("Select a user to assign this certificate to.");
      return;
    }
    if (!title.trim()) {
      toast.error("Add a certificate name so you know who/what this is for.");
      return;
    }
    if (!selectedMedia?.id) {
      toast.error("Select a certificate file from the media library.");
      return;
    }

    setSaving(true);
    try {
      const cert = await adminCertificates.assign({
        userId: selectedUser.id,
        title: title.trim(),
        mediaId: selectedMedia.id,
      });
      setItems((prev) => [cert, ...prev]);
      setTitle("");
      setSelectedMedia(null);
      setSelectedUser(null);
      setUserQuery("");
      setUserResults([]);
      toast.success("Certificate assigned. The user can download it from their dashboard.");
    } catch (err) {
      toast.error(errorMessage(err, "Could not assign certificate."));
    } finally {
      setSaving(false);
    }
  }

  const mediaValue = selectedMedia
    ? {
        id: selectedMedia.id,
        url: selectedMedia.url || selectedMedia.cloudfrontUrl || "",
        altText: selectedMedia.altText ?? selectedMedia.alt ?? null,
      }
    : null;

  return (
    <div>
      <PageHeader
        title="Certificates"
        description="Pick a file from the media library (or upload there), name it, and assign it to a learner."
      />

      {canManage ? (
        <Card className="mb-6">
          <h3 className="font-heading text-base font-bold text-slate-900">Assign certificate</h3>
          <p className="mt-1 text-sm text-slate-500">
            Search by name, email, phone, or user ID. Select or upload the certificate in the media modal, then assign.
          </p>

          <form className="mt-5 space-y-4" onSubmit={(e) => void handleAssign(e)}>
            <Field label="Certificate name" hint="Shown to you and the learner — e.g. ICP-ACC Certificate — Ritu Raj">
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Certificate name / learner label"
                required
              />
            </Field>

            <Field label="Assign to user">
              {selectedUser ? (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-primary-700/25 bg-primary-700/5 px-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {selectedUser.name || "Unnamed user"}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {selectedUser.email} · {selectedUser.id}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      setSelectedUser(null);
                      setUserQuery("");
                    }}
                  >
                    Change
                  </Button>
                </div>
              ) : (
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    value={userQuery}
                    onChange={(e) => setUserQuery(e.target.value)}
                    placeholder="Search name, email, phone, or user ID…"
                    className="pl-9"
                  />
                  {(searchingUsers || userResults.length > 0 || userQuery.trim().length >= 2) && (
                    <div className="absolute z-20 mt-1 max-h-64 w-full overflow-auto rounded-xl border border-slate-200 bg-white shadow-lg">
                      {searchingUsers ? (
                        <p className="px-3 py-3 text-xs text-slate-500">Searching…</p>
                      ) : userResults.length === 0 ? (
                        <p className="px-3 py-3 text-xs text-slate-500">No users matched.</p>
                      ) : (
                        <ul>
                          {userResults.map((u) => (
                            <li key={u.id}>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedUser(u);
                                  setUserQuery("");
                                  setUserResults([]);
                                  if (!title.trim() && u.name) {
                                    setTitle(`${u.name} — Certificate`);
                                  }
                                }}
                                className="flex w-full cursor-pointer items-start gap-2 px-3 py-2.5 text-left transition hover:bg-slate-50"
                              >
                                <UserRound className="mt-0.5 size-4 shrink-0 text-slate-400" />
                                <span className="min-w-0">
                                  <span className="block text-sm font-semibold text-slate-900">
                                    {u.name || "Unnamed user"}
                                  </span>
                                  <span className="block truncate text-xs text-slate-500">
                                    {u.email} · {u.id.slice(0, 8)}…
                                  </span>
                                </span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              )}
            </Field>

            <MediaPickerField
              label="Certificate file"
              value={mediaValue}
              onChange={setSelectedMedia}
              accept="application/pdf,.pdf,image/*"
              kind="document"
              folder="certificates"
            />
            {selectedMedia ? (
              <p className="-mt-2 text-xs text-slate-500">
                Selected: {selectedMedia.fileName || selectedMedia.altText || selectedMedia.id}
              </p>
            ) : (
              <p className="-mt-2 text-xs text-slate-500">
                Open the media library to pick an existing file or upload a new PDF/image into Certificates.
              </p>
            )}

            <Button type="submit" loading={saving} className="cursor-pointer">
              <FileUp className="size-4" />
              Assign certificate
            </Button>
          </form>
        </Card>
      ) : null}

      <Table>
        <Thead>
          <tr>
            <Th>Certificate</Th>
            <Th>User</Th>
            <Th>Course / note</Th>
            <Th>Issued</Th>
            <Th className="text-right">File</Th>
          </tr>
        </Thead>
        <tbody>
          {loading ? (
            <LoadingRow colSpan={5} />
          ) : items.length === 0 ? (
            <tr>
              <td colSpan={5}>
                <EmptyState message="No certificates yet. Assign the first one above." />
              </td>
            </tr>
          ) : (
            items.map((cert) => (
              <Tr key={cert.id}>
                <Td>
                  <p className="font-semibold text-slate-900">
                    {cert.title || cert.certificateNumber}
                  </p>
                  <p className="text-xs text-slate-400">{cert.certificateNumber}</p>
                </Td>
                <Td className="text-xs text-slate-600">
                  <p className="font-medium text-slate-800">
                    {cert.user?.name || "—"}
                  </p>
                  <p>{cert.user?.email || cert.userId}</p>
                </Td>
                <Td className="text-xs text-slate-500">
                  {cert.course?.title || (cert.enrollmentId ? "Enrollment-issued" : "Manually assigned")}
                </Td>
                <Td className="whitespace-nowrap text-xs text-slate-500">
                  {new Date(cert.issuedAt).toLocaleDateString()}
                </Td>
                <Td className="text-right">
                  {cert.downloadUrl ? (
                    <a
                      href={cert.downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-primary-700 hover:underline"
                    >
                      Open <ExternalLink className="size-3.5" />
                    </a>
                  ) : (
                    <span className="text-xs text-slate-400">No file</span>
                  )}
                </Td>
              </Tr>
            ))
          )}
        </tbody>
      </Table>

      <Pagination page={page} pageSize={pageSize} total={total} onPageChange={setPage} />
    </div>
  );
}
