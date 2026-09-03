"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useMemo } from "react";
import { ExternalLink, Globe, History, Pencil, RotateCcw, Trash2, Upload, X } from "lucide-react";
import { adminMedia, type AdminMediaAsset, type AdminMediaUsage } from "@/lib/admin-api";
import { Button, EmptyState, Field, Input, PageHeader, Pagination, Select, Spinner } from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useConfirm, ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { MediaFileTile, getMediaAssetMeta } from "@/components/admin/MediaFileTile";

const FOLDERS = [
  { key: "all", label: "All folders" },
  { key: "home", label: "Home" },
  { key: "courses", label: "Courses" },
  { key: "course-categories", label: "Course categories" },
  { key: "blogs", label: "Blog" },
  { key: "resources", label: "Resources" },
  { key: "podcasts", label: "Podcasts" },
  { key: "certificates", label: "Certificates" },
  { key: "users", label: "Users" },
  { key: "temp", label: "Temp / Misc" },
];

function formatBytes(bytes: number) {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const exp = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** exp).toFixed(1)} ${units[exp]}`;
}

function humanizeField(field: string) {
  const last = field.split(".").pop() || field;
  return last
    .replace(/Json$/i, "")
    .replace(/MediaIds?$/i, "")
    .replace(/Url$/i, "")
    .replace(/Id$/i, "")
    .replace(/\[(\d+)\]/g, " $1")
    .replace(/([A-Z])/g, " $1")
    .replace(/[_-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^./, (c) => c.toUpperCase());
}

function normalizeUsage(raw: AdminMediaUsage): AdminMediaUsage {
  const entityId = raw.entityId || raw.id || "";
  return {
    entityType: raw.entityType || raw.model || "Unknown",
    entityId,
    label: raw.label || raw.entityType || raw.model || "Untitled",
    field: raw.field || "—",
    adminPath: raw.adminPath ?? null,
    publicPath: raw.publicPath ?? null,
    current: raw.current !== false,
    liveOnWeb: Boolean(raw.liveOnWeb),
  };
}

function usageBadge(asset: AdminMediaAsset) {
  if (asset.deletedAt) {
    return <span className="absolute right-1 top-1 rounded bg-red-600 px-1.5 py-0.5 text-[9px] font-bold text-white">Trashed</span>;
  }
  if (asset.liveOnWeb) {
    return (
      <span className="absolute left-1 top-1 rounded bg-emerald-600 px-1.5 py-0.5 text-[9px] font-bold text-white">
        On site{(asset.usageCount ?? 0) > 1 ? ` · ${asset.usageCount}` : ""}
      </span>
    );
  }
  if (asset.inUse || (asset.usageCount ?? 0) > 0) {
    return (
      <span className="absolute left-1 top-1 rounded bg-amber-600 px-1.5 py-0.5 text-[9px] font-bold text-white">
        In admin{(asset.usageCount ?? 0) > 1 ? ` · ${asset.usageCount}` : ""}
      </span>
    );
  }
  if ((asset.formerUsageCount ?? 0) > 0) {
    return (
      <span className="absolute left-1 top-1 rounded bg-slate-600 px-1.5 py-0.5 text-[9px] font-bold text-white">
        Was used
      </span>
    );
  }
  return null;
}

function UsageList({ rows }: { rows: AdminMediaUsage[] }) {
  return (
    <ul className="space-y-2">
      {rows.map((u, i) => (
        <li
          key={`${u.entityType}-${u.entityId}-${u.field}-${i}`}
          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700"
        >
          <p className="font-semibold text-slate-900">{u.label}</p>
          <p className="mt-0.5 text-slate-500">
            {u.entityType}
            <span className="text-slate-300"> · </span>
            {humanizeField(u.field)}
          </p>
          {(u.adminPath || u.publicPath) && (
            <div className="mt-1.5 flex flex-wrap gap-2">
              {u.adminPath ? (
                <Link href={u.adminPath} className="inline-flex items-center gap-1 font-semibold text-primary-700 hover:underline">
                  Open in admin <ExternalLink className="size-3" strokeWidth={2.25} />
                </Link>
              ) : null}
              {u.publicPath ? (
                <Link
                  href={u.publicPath}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-700 hover:underline"
                >
                  View on site <ExternalLink className="size-3" strokeWidth={2.25} />
                </Link>
              ) : null}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

export default function AdminMediaPage() {
  const toast = useToast();
  const [items, setItems] = useState<AdminMediaAsset[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [folder, setFolder] = useState("all");
  const [search, setSearch] = useState("");
  const [showTrash, setShowTrash] = useState(false);
  const [uploadFolder, setUploadFolder] = useState("temp");
  const [uploading, setUploading] = useState(false);
  const [selected, setSelected] = useState<AdminMediaAsset | null>(null);
  const [usage, setUsage] = useState<AdminMediaUsage[] | null>(null);
  const [usageLoading, setUsageLoading] = useState(false);
  const [altDraft, setAltDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const confirmDialog = useConfirm();
  const pageSize = 30;

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await adminMedia.list({
          page,
          pageSize,
          folder: showTrash || folder === "all" ? undefined : folder,
          includeDeleted: showTrash,
          search: search || undefined,
        });
        if (cancelled) return;
        setItems(res.items);
        setTotal(res.total);
      } catch (err) {
        if (!cancelled) toast.error(errorMessage(err, "Could not load media library."));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, folder, showTrash, search]);

  async function handleUpload(file: File) {
    setUploading(true);
    try {
      const asset = await adminMedia.upload(file, uploadFolder);
      if (!showTrash) {
        setItems((prev) => [asset, ...prev]);
        setTotal((t) => t + 1);
      }
      toast.success("File uploaded.");
    } catch (err) {
      toast.error(errorMessage(err, "Upload failed."));
    } finally {
      setUploading(false);
    }
  }

  function openDetail(asset: AdminMediaAsset) {
    setSelected(asset);
    setAltDraft(asset.altText ?? "");
    setUsage(null);
    setUsageLoading(true);
    adminMedia
      .usage(asset.id)
      .then((rows) => setUsage((rows ?? []).map(normalizeUsage)))
      .catch(() => setUsage([]))
      .finally(() => setUsageLoading(false));
  }

  async function handleSaveAlt() {
    if (!selected) return;
    setSaving(true);
    try {
      const updated = await adminMedia.rename(selected.id, { altText: altDraft });
      setItems((prev) => prev.map((a) => (a.id === updated.id ? { ...a, ...updated } : a)));
      setSelected((prev) => (prev ? { ...prev, ...updated } : updated));
      toast.success("Alt text updated.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  function handleDelete(asset: AdminMediaAsset) {
    // Close detail first so the confirm dialog is fully visible / usable.
    setSelected(null);
    confirmDialog.ask(async () => {
      try {
        await adminMedia.softDelete(asset.id);
        setItems((prev) => prev.filter((a) => a.id !== asset.id));
        setTotal((t) => Math.max(0, t - 1));
        toast.success("Moved to trash. Open Trash to restore or permanently delete.");
      } catch (err) {
        toast.error(errorMessage(err, "Could not move to trash."));
      }
    });
  }

  function handleRestore(asset: AdminMediaAsset) {
    setSelected(null);
    confirmDialog.ask(async () => {
      try {
        await adminMedia.restore(asset.id);
        setItems((prev) => prev.filter((a) => a.id !== asset.id));
        setTotal((t) => Math.max(0, t - 1));
        toast.success("Restored to the media library.");
      } catch (err) {
        toast.error(errorMessage(err, "Could not restore."));
      }
    });
  }

  function handlePermanentDelete(asset: AdminMediaAsset) {
    setSelected(null);
    confirmDialog.ask(async () => {
      try {
        await adminMedia.permanentDelete(asset.id);
        setItems((prev) => prev.filter((a) => a.id !== asset.id));
        setTotal((t) => Math.max(0, t - 1));
        toast.success("Permanently deleted.");
      } catch (err) {
        toast.error(errorMessage(err, "Could not permanently delete."));
      }
    });
  }

  const [typeFilter, setTypeFilter] = useState<"all" | "images" | "documents" | "media">("all");

  const filteredItems = useMemo(() => {
    if (typeFilter === "all") return items;
    return items.filter((asset) => {
      const meta = getMediaAssetMeta(asset);
      if (typeFilter === "images") return meta.isImage;
      if (typeFilter === "documents") return !meta.isImage && (meta.type === "pdf" || meta.type === "doc" || meta.type === "sheet" || meta.type === "file");
      if (typeFilter === "media") return meta.type === "audio" || meta.type === "video";
      return true;
    });
  }, [items, typeFilter]);

  return (
    <div>
      <PageHeader title="Media Library" description="Every image and file uploaded across the CMS, stored in S3 and served via CloudFront." />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <Input
          placeholder="Search files…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="w-full sm:min-w-48 sm:flex-1 sm:max-w-xs"
        />
        <Select
          value={showTrash ? "all" : folder}
          onChange={(e) => {
            setShowTrash(false);
            setFolder(e.target.value);
            setPage(1);
            setSelected(null);
          }}
          className="w-full sm:w-48"
          disabled={showTrash}
        >
          {FOLDERS.map((f) => (
            <option key={f.key} value={f.key}>
              {f.label}
            </option>
          ))}
        </Select>

        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 text-xs font-medium text-slate-600">
          <button
            type="button"
            onClick={() => setTypeFilter("all")}
            className={`cursor-pointer rounded-md px-2.5 py-1 transition ${
              typeFilter === "all" ? "bg-white font-semibold text-slate-900 shadow-xs" : "hover:text-slate-900"
            }`}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => setTypeFilter("images")}
            className={`cursor-pointer rounded-md px-2.5 py-1 transition ${
              typeFilter === "images" ? "bg-white font-semibold text-primary-700 shadow-xs" : "hover:text-slate-900"
            }`}
          >
            Images
          </button>
          <button
            type="button"
            onClick={() => setTypeFilter("documents")}
            className={`cursor-pointer rounded-md px-2.5 py-1 transition ${
              typeFilter === "documents" ? "bg-white font-semibold text-red-700 shadow-xs" : "hover:text-slate-900"
            }`}
          >
            PDFs / Docs
          </button>
        </div>

        <Button
          type="button"
          variant={showTrash ? "primary" : "secondary"}
          onClick={() => {
            setShowTrash((v) => !v);
            setPage(1);
            setSelected(null);
          }}
        >
          <Trash2 className="size-4" />
          {showTrash ? "Exit trash" : "View trash"}
        </Button>

        {showTrash ? (
          <p className="text-xs text-slate-500 sm:ml-1">Soft-deleted files. Restore or permanently delete.</p>
        ) : (
          <div className="flex items-center gap-2">
            <Select value={uploadFolder} onChange={(e) => setUploadFolder(e.target.value)} className="w-auto">
              {FOLDERS.filter((f) => f.key !== "all").map((f) => (
                <option key={f.key} value={f.key}>
                  Upload to: {f.label}
                </option>
              ))}
            </Select>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.csv,application/pdf"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleUpload(file);
                e.target.value = "";
              }}
            />
            <Button variant="secondary" onClick={() => fileInputRef.current?.click()} loading={uploading}>
              <Upload className="size-4" /> Upload
            </Button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner />
        </div>
      ) : filteredItems.length === 0 ? (
        <EmptyState message={showTrash ? "Trash is empty." : "No media matches these filters."} />
      ) : (
        <>
          <p className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-emerald-600" /> On the website
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-amber-600" /> In admin only
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-slate-500" /> Previously used
            </span>
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-6">
            {filteredItems.map((asset) => (
            <button
              key={asset.id}
              type="button"
              onClick={() => openDetail(asset)}
              className={`group relative aspect-square cursor-pointer overflow-hidden rounded-xl border bg-slate-50 transition hover:ring-2 hover:ring-primary-700 ${
                asset.deletedAt ? "border-red-300 opacity-70" : "border-slate-200"
              }`}
              title={asset.fileName}
            >
              <MediaFileTile asset={asset} />
              <span className="absolute inset-x-0 bottom-0 truncate bg-black/60 px-1.5 py-1 text-[10px] font-medium text-white opacity-0 backdrop-blur-xs transition group-hover:opacity-100">
                {asset.fileName}
              </span>
              {usageBadge(asset)}
            </button>
            ))}
          </div>
        </>
      )}

      <Pagination page={page} pageSize={pageSize} total={total} onPageChange={setPage} />

      {selected ? (
        <div className="fixed inset-0 z-180 flex items-center justify-center p-4">
          <button type="button" aria-label="Close" className="absolute inset-0 cursor-pointer bg-slate-900/50" onClick={() => setSelected(null)} />
          <div role="dialog" aria-modal="true" className="relative z-10 flex max-h-[85dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h3 className="font-heading truncate text-base font-bold text-slate-900">{selected.fileName}</h3>
              <button type="button" onClick={() => setSelected(null)} aria-label="Close" className="cursor-pointer rounded-full p-1.5 text-slate-500 hover:bg-slate-100">
                <X className="size-5" strokeWidth={2} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <div className="relative mb-4 aspect-video overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                {selected.mimeType?.startsWith("image/") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={selected.url || selected.thumbnailUrl || undefined}
                    alt={selected.altText ?? selected.fileName}
                    className="size-full object-contain"
                  />
                ) : (
                  <div className="flex size-full flex-col items-center justify-center p-4">
                    <div className="size-28">
                      <MediaFileTile asset={selected} className="rounded-xl shadow-xs" />
                    </div>
                    {selected.url ? (
                      <a
                        href={selected.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-primary-700 px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-primary-800"
                      >
                        Open / download file <ExternalLink className="size-3.5" />
                      </a>
                    ) : null}
                  </div>
                )}
              </div>
              <dl className="mb-4 grid grid-cols-2 gap-2 text-xs text-slate-500">
                <div>
                  <dt className="font-semibold text-slate-700">Size</dt>
                  <dd>{formatBytes(selected.sizeBytes)}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-700">Dimensions</dt>
                  <dd>{selected.width && selected.height ? `${selected.width} × ${selected.height}` : "—"}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-700">Folder</dt>
                  <dd>{selected.folder}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-700">Uploaded</dt>
                  <dd>{new Date(selected.createdAt).toLocaleDateString()}</dd>
                </div>
              </dl>
              {!selected.deletedAt ? (
                <>
                  <Field label="Alt text" hint="Used for SEO and accessibility.">
                    <Input value={altDraft} onChange={(e) => setAltDraft(e.target.value)} placeholder="Describe this image" />
                  </Field>
                  <div className="mt-3">
                    <Button variant="secondary" loading={saving} onClick={handleSaveAlt}>
                      Save alt text
                    </Button>
                  </div>
                </>
              ) : null}

              <div className="mt-5 border-t border-slate-200 pt-4">
                {(() => {
                  const liveRows = (usage ?? []).filter((u) => u.liveOnWeb);
                  const adminRows = (usage ?? []).filter((u) => u.current && !u.liveOnWeb);
                  const formerRows = (usage ?? []).filter((u) => !u.current);
                  const total = liveRows.length + adminRows.length + formerRows.length;
                  return (
                    <>
                      <h4 className="mb-2 text-xs font-bold tracking-wide text-slate-500 uppercase">
                        Where this file is used{total > 0 ? ` · ${total}` : ""}
                      </h4>
                      {usageLoading ? (
                        <Spinner />
                      ) : total === 0 ? (
                        <p className="text-xs text-slate-400">Not used on the website or in admin. Safe to delete.</p>
                      ) : (
                        <div className="space-y-4">
                          {liveRows.length > 0 ? (
                            <div>
                              <p className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700">
                                <Globe className="size-3.5" /> Live on the website
                              </p>
                              <UsageList rows={liveRows} />
                            </div>
                          ) : null}
                          {adminRows.length > 0 ? (
                            <div>
                              <p className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-700">
                                <Pencil className="size-3.5" /> In admin — not published yet
                              </p>
                              <UsageList rows={adminRows} />
                            </div>
                          ) : null}
                          {formerRows.length > 0 ? (
                            <div>
                              <p className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                                <History className="size-3.5" /> Previously used
                              </p>
                              <p className="mb-2 text-[11px] text-slate-400">
                                The page or item was removed, or this file was replaced.
                              </p>
                              <UsageList rows={formerRows} />
                            </div>
                          ) : null}
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            </div>
            <div className="flex flex-wrap justify-end gap-2 border-t border-slate-200 px-5 py-3">
              {selected.deletedAt ? (
                <>
                  <Button variant="secondary" onClick={() => handleRestore(selected)}>
                    <RotateCcw className="size-4" /> Restore
                  </Button>
                  <Button variant="danger" onClick={() => handlePermanentDelete(selected)}>
                    <Trash2 className="size-4" /> Delete forever
                  </Button>
                </>
              ) : (
                <Button
                  variant="danger"
                  disabled={!!usage && usage.some((u) => u.current)}
                  title={
                    usage && usage.some((u) => u.current)
                      ? "This file is still in use — remove or replace it on those pages first."
                      : undefined
                  }
                  onClick={() => handleDelete(selected)}
                >
                  <Trash2 className="size-4" /> Move to trash
                </Button>
              )}
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={confirmDialog.open}
        title={showTrash ? "Confirm this action?" : "Move to trash?"}
        description={
          showTrash
            ? "This change is applied immediately."
            : "The file is soft-deleted and kept in Trash until you restore or permanently delete it."
        }
        confirmLabel="Confirm"
        loading={confirmDialog.loading}
        onConfirm={confirmDialog.confirm}
        onCancel={confirmDialog.cancel}
      />
    </div>
  );
}
