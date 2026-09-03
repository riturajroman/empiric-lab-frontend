"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { ImageOff, Search, Upload, X } from "lucide-react";
import { adminMedia, type AdminMediaAsset } from "@/lib/admin-api";
import {
  Button,
  EmptyState,
  Field,
  Input,
  Spinner,
} from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";
import {
  MediaFileTile,
  getMediaAssetMeta,
} from "@/components/admin/MediaFileTile";

function mediaSrc(
  asset:
    | {
        thumbnailUrl?: string | null;
        url?: string | null;
        cloudfrontUrlThumb?: string | null;
        cloudfrontUrl?: string | null;
      }
    | null
    | undefined,
) {
  const raw =
    asset?.thumbnailUrl ||
    asset?.url ||
    asset?.cloudfrontUrlThumb ||
    asset?.cloudfrontUrl ||
    "";
  return typeof raw === "string" && raw.trim().length > 0 ? raw.trim() : null;
}

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

const FOLDERS: { key: string; label: string }[] = [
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

export type MediaTypeFilter = "all" | "images" | "documents" | "media";

function initialTypeFilterForAccept(accept: string): MediaTypeFilter {
  const a = accept.toLowerCase();
  if (a.includes("image")) return "images";
  if (
    a.includes("pdf") ||
    a.includes("doc") ||
    a.includes("word") ||
    a.includes("application")
  )
    return "documents";
  if (a.includes("audio") || a.includes("video")) return "media";
  return "all";
}

/** Media library browser + uploader, used from RichTextEditor's image button and any "cover image" field. */
export function MediaPickerModal({
  open,
  onClose,
  onSelect,
  accept = "image/*",
  defaultFolder = "all",
  /** When true, selecting an image opens an alt-text step before confirming (featured / body / CTA images). */
  withAlt = false,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (asset: AdminMediaAsset) => void;
  /** File input accept filter — defaults to images; pass "application/pdf" for document pickers (e.g. reference book files). */
  accept?: string;
  /** Initial browse/upload folder when the modal opens. */
  defaultFolder?: string;
  withAlt?: boolean;
}) {
  const isClient = useIsClient();
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<AdminMediaAsset[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [folder, setFolder] = useState(defaultFolder);
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<MediaTypeFilter | null>(null);
  const typeFilter = selectedTypeFilter ?? initialTypeFilterForAccept(accept);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [pending, setPending] = useState<AdminMediaAsset | null>(null);
  const [altDraft, setAltDraft] = useState("");
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 200);
    return () => window.clearTimeout(t);
  }, [search]);

  function handleClose() {
    setPending(null);
    setAltDraft("");
    setSearch("");
    setDebouncedSearch("");
    setSelectedTypeFilter(null);
    onClose();
  }

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await adminMedia.list({
          page: 1,
          pageSize: 500,
          folder: folder === "all" ? undefined : folder,
          search: debouncedSearch || undefined,
        });
        if (!cancelled) {
          setItems(res.items);
          setTotal(res.total);
        }
      } catch (err) {
        if (!cancelled)
          toast.error(errorMessage(err, "Could not load media library."));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, folder, debouncedSearch]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((asset) => {
      const meta = getMediaAssetMeta(asset);
      if (typeFilter === "images" && !meta.isImage) return false;
      if (typeFilter === "documents" && meta.isImage) return false;
      if (
        typeFilter === "media" &&
        meta.type !== "audio" &&
        meta.type !== "video"
      )
        return false;

      if (!q) return true;
      const fn = (asset.fileName || "").toLowerCase();
      const alt = (asset.altText || "").toLowerCase();
      const key = (asset.s3Key || "").toLowerCase();
      return fn.includes(q) || alt.includes(q) || key.includes(q);
    });
  }, [items, search, typeFilter]);

  async function handleUpload(file: File) {
    const uploadFolder = folder === "all" ? "temp" : folder;
    setUploading(true);
    try {
      const asset = await adminMedia.upload(file, uploadFolder);
      if (folder === "all" || folder === uploadFolder) {
        setItems((prev) => [asset, ...prev]);
        setTotal((t) => t + 1);
      } else {
        setFolder(uploadFolder);
      }
      toast.success("File uploaded.");
      if (withAlt) {
        setPending(asset);
        setAltDraft(asset.altText ?? "");
      } else {
        // Auto-select the newly uploaded file for the field that opened this modal.
        onSelect(asset);
        handleClose();
      }
    } catch (err) {
      toast.error(errorMessage(err, "Upload failed."));
    } finally {
      setUploading(false);
    }
  }

  function pick(asset: AdminMediaAsset) {
    if (withAlt) {
      setPending(asset);
      setAltDraft(asset.altText ?? "");
      return;
    }
    onSelect(asset);
    handleClose();
  }

  async function confirmPending() {
    if (!pending) return;
    setConfirming(true);
    try {
      let asset = pending;
      const nextAlt = altDraft.trim();
      if (nextAlt !== (pending.altText ?? "").trim()) {
        asset = await adminMedia.rename(pending.id, { altText: nextAlt });
        setItems((prev) =>
          prev.map((a) =>
            a.id === asset.id ? { ...a, ...asset, altText: nextAlt } : a,
          ),
        );
      }
      onSelect({ ...asset, altText: nextAlt || asset.altText || "" });
      handleClose();
    } catch (err) {
      toast.error(errorMessage(err, "Could not save alt text."));
    } finally {
      setConfirming(false);
    }
  }

  if (!open || !isClient) return null;

  const pendingSrc = pending ? mediaSrc(pending) : null;

  return createPortal(
    <div
      className="fixed inset-0 z-180 flex items-center justify-center p-4"
      role="presentation"
    >
      <button
        type="button"
        aria-label="Close"
        className="absolute inset-0 cursor-pointer bg-slate-900/50"
        onClick={handleClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        className="relative z-10 flex max-h-[85dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h3 className="font-heading text-base font-bold text-slate-900">
              Media Library
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {loading && items.length === 0
                ? "Loading…"
                : search.trim()
                  ? `${filteredItems.length} match${filteredItems.length === 1 ? "" : "es"} (${total} in folder)`
                  : `${total} file${total === 1 ? "" : "s"}`}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close"
            className="cursor-pointer rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="size-5" strokeWidth={2} />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 border-b border-slate-200 px-5 py-3">
          <label className="sr-only" htmlFor="media-folder-filter">
            Folder
          </label>
          <select
            id="media-folder-filter"
            value={folder}
            onChange={(e) => setFolder(e.target.value)}
            className="h-9 cursor-pointer rounded-lg border border-slate-300 bg-white px-2.5 text-sm outline-none focus:border-primary-700"
          >
            {FOLDERS.map((f) => (
              <option key={f.key} value={f.key}>
                {f.label}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 text-xs font-medium text-slate-600">
            <button
              type="button"
              onClick={() => setSelectedTypeFilter("all")}
              className={`cursor-pointer rounded-md px-2.5 py-1 transition ${
                typeFilter === "all"
                  ? "bg-white font-semibold text-slate-900 shadow-xs"
                  : "hover:text-slate-900"
              }`}
            >
              All files
            </button>
            <button
              type="button"
              onClick={() => setSelectedTypeFilter("images")}
              className={`cursor-pointer rounded-md px-2.5 py-1 transition ${
                typeFilter === "images"
                  ? "bg-white font-semibold text-primary-700 shadow-xs"
                  : "hover:text-slate-900"
              }`}
            >
              Images
            </button>
            <button
              type="button"
              onClick={() => setSelectedTypeFilter("documents")}
              className={`cursor-pointer rounded-md px-2.5 py-1 transition ${
                typeFilter === "documents"
                  ? "bg-white font-semibold text-red-700 shadow-xs"
                  : "hover:text-slate-900"
              }`}
            >
              PDFs & Docs
            </button>
          </div>

          <div className="relative min-w-40 flex-1 sm:max-w-xs">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-slate-400"
              strokeWidth={2}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search files…"
              className="h-9 w-full rounded-lg border border-slate-300 bg-white pl-8.5 pr-7 text-sm outline-none placeholder:text-slate-400 focus:border-primary-700 focus:ring-1 focus:ring-primary-700"
            />
            {search ? (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded p-0.5 text-slate-400 hover:text-slate-600"
              >
                <X className="size-3.5" />
              </button>
            ) : null}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept={accept}
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleUpload(file);
              e.target.value = "";
            }}
          />
          <Button
            variant="secondary"
            onClick={() => fileInputRef.current?.click()}
            loading={uploading}
          >
            <Upload className="size-4" strokeWidth={2} /> Upload file
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {loading && items.length === 0 ? (
            <div className="flex justify-center py-12">
              <Spinner />
            </div>
          ) : filteredItems.length === 0 ? (
            <EmptyState
              message={
                search.trim()
                  ? `No media files found matching “${search}”.`
                  : folder === "all"
                    ? `No ${typeFilter === "images" ? "images" : typeFilter === "documents" ? "documents" : "media"} found. Upload your first file above.`
                    : `No files in “${FOLDERS.find((f) => f.key === folder)?.label ?? folder}”. Switch to All folders or upload here.`
              }
            />
          ) : (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
              {filteredItems.map((asset) => {
                const selected = pending?.id === asset.id;
                return (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => pick(asset)}
                    className={`group relative aspect-square cursor-pointer overflow-hidden rounded-xl border bg-slate-50 transition hover:ring-2 hover:ring-primary-700 ${
                      selected
                        ? "border-primary-700 ring-2 ring-primary-700"
                        : "border-slate-200"
                    }`}
                    title={asset.fileName || asset.id}
                  >
                    <MediaFileTile asset={asset} />
                    <span className="absolute inset-x-0 bottom-0 truncate bg-black/60 px-1.5 py-1 text-[10px] font-medium text-white opacity-0 backdrop-blur-xs transition group-hover:opacity-100">
                      {asset.fileName || asset.id}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {withAlt && pending ? (
          <div className="border-t border-slate-200 bg-slate-50 px-5 py-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="relative size-16 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white">
                {pendingSrc ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={pendingSrc}
                    alt=""
                    className="size-full object-cover"
                  />
                ) : null}
              </div>
              <div className="min-w-0 flex-1">
                <Field
                  label="Image alt text"
                  hint="Describe the image for accessibility and SEO (not used for avatars)."
                >
                  <Input
                    value={altDraft}
                    onChange={(e) => setAltDraft(e.target.value)}
                    placeholder="e.g. ScrumMaster certificate preview"
                    autoFocus
                  />
                </Field>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setPending(null)}
                >
                  Back
                </Button>
                <Button
                  type="button"
                  loading={confirming}
                  onClick={confirmPending}
                >
                  Use image
                </Button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}

/** A form field: shows the currently-selected image (if any) + a button to open the picker. */
export function MediaPickerField({
  label,
  value,
  onChange,
  accept = "image/*",
  kind = "image",
  disabled = false,
  folder = "all",
  /** Prompt for alt text when picking (featured / CTA images). Off for avatars. */
  withAlt = false,
}: {
  label: string;
  value:
    | { id: string; url: string; altText?: string | null }
    | null
    | undefined;
  onChange: (asset: AdminMediaAsset | null) => void;
  accept?: string;
  /** "document" shows a file-icon placeholder instead of trying to render an image preview (e.g. book PDFs). */
  kind?: "image" | "document";
  disabled?: boolean;
  /** Default media folder when opening the picker. */
  folder?: string;
  withAlt?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<{ id: string; url: string } | null>(
    null,
  );
  const fromValue = value?.url?.trim() || "";
  const fromPicked = value && picked?.id === value.id ? picked.url.trim() : "";
  const previewUrl = value == null ? "" : fromValue || fromPicked;
  const showImage = kind === "image" && Boolean(previewUrl);

  return (
    <div>
      <span className="mb-1.5 block text-sm font-semibold text-slate-800">
        {label}
      </span>
      <div className="flex items-center gap-3">
        <div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-300 bg-slate-50">
          {showImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt={value?.altText || label || "Selected media"}
              className="size-full object-cover"
            />
          ) : (
            <ImageOff className="size-5 text-slate-300" strokeWidth={1.5} />
          )}
        </div>
        <div className="flex flex-col gap-2">
          <Button
            type="button"
            variant="secondary"
            disabled={disabled}
            onClick={() => setOpen(true)}
          >
            {value ? `Change ${kind}` : `Select ${kind}`}
          </Button>
          {value && !disabled ? (
            <button
              type="button"
              onClick={() => {
                setPicked(null);
                onChange(null);
              }}
              className="cursor-pointer text-left text-xs font-semibold text-red-600 hover:underline"
            >
              Remove
            </button>
          ) : null}
        </div>
      </div>
      {open ? (
        <MediaPickerModal
          key={`media-picker-${folder}-${withAlt ? "alt" : "plain"}`}
          open
          accept={accept}
          defaultFolder={folder}
          withAlt={withAlt}
          onClose={() => setOpen(false)}
          onSelect={(asset) => {
            const src = mediaSrc(asset);
            if (src) setPicked({ id: asset.id, url: src });
            onChange(asset);
            setOpen(false);
          }}
        />
      ) : null}
    </div>
  );
}
