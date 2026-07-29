"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { ImageOff, Upload, X } from "lucide-react";
import { adminMedia, type AdminMediaAsset } from "@/lib/admin-api";
import { Button, EmptyState, Spinner } from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";

function mediaSrc(asset: {
  thumbnailUrl?: string | null;
  url?: string | null;
  cloudfrontUrlThumb?: string | null;
  cloudfrontUrl?: string | null;
} | null | undefined) {
  const raw = asset?.thumbnailUrl || asset?.url || asset?.cloudfrontUrlThumb || asset?.cloudfrontUrl || "";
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
  { key: "certificates", label: "Certificates" },
  { key: "users", label: "Users" },
  { key: "temp", label: "Temp / Misc" },
];

/** Media library browser + uploader, used from RichTextEditor's image button and any "cover image" field. */
export function MediaPickerModal({
  open,
  onClose,
  onSelect,
  accept = "image/*",
  defaultFolder = "all",
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (asset: AdminMediaAsset) => void;
  /** File input accept filter — defaults to images; pass "application/pdf" for document pickers (e.g. reference book files). */
  accept?: string;
  /** Initial browse/upload folder when the modal opens. */
  defaultFolder?: string;
}) {
  const isClient = useIsClient();
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<AdminMediaAsset[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [folder, setFolder] = useState(defaultFolder);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await adminMedia.list({
          page: 1,
          pageSize: 100,
          folder: folder === "all" ? undefined : folder,
        });
        if (!cancelled) {
          setItems(res.items);
          setTotal(res.total);
        }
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
  }, [open, folder]);

  async function handleUpload(file: File) {
    const uploadFolder = folder === "all" ? "temp" : folder;
    setUploading(true);
    try {
      const asset = await adminMedia.upload(file, uploadFolder);
      // If browsing "all" or the upload folder matches the current filter, show it immediately.
      if (folder === "all" || folder === uploadFolder) {
        setItems((prev) => [asset, ...prev]);
        setTotal((t) => t + 1);
      } else {
        setFolder(uploadFolder);
      }
      toast.success("Image uploaded.");
    } catch (err) {
      toast.error(errorMessage(err, "Upload failed."));
    } finally {
      setUploading(false);
    }
  }

  if (!open || !isClient) return null;

  return createPortal(
    <div className="fixed inset-0 z-180 flex items-center justify-center p-4" role="presentation">
      <button type="button" aria-label="Close" className="absolute inset-0 cursor-pointer bg-slate-900/50" onClick={onClose} />
      <div role="dialog" aria-modal="true" className="relative z-10 flex max-h-[85dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h3 className="font-heading text-base font-bold text-slate-900">Media Library</h3>
            <p className="mt-0.5 text-xs text-slate-500">{loading ? "Loading…" : `${total} file${total === 1 ? "" : "s"}`}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="cursor-pointer rounded-full p-1.5 text-slate-500 hover:bg-slate-100">
            <X className="size-5" strokeWidth={2} />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 px-5 py-3">
          <label className="sr-only" htmlFor="media-folder-filter">
            Folder
          </label>
          <select
            id="media-folder-filter"
            value={folder}
            onChange={(e) => setFolder(e.target.value)}
            className="h-9 cursor-pointer rounded-lg border border-slate-300 bg-white px-2.5 text-sm"
          >
            {FOLDERS.map((f) => (
              <option key={f.key} value={f.key}>
                {f.label}
              </option>
            ))}
          </select>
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
          <Button variant="secondary" onClick={() => fileInputRef.current?.click()} loading={uploading}>
            <Upload className="size-4" strokeWidth={2} /> Upload image
          </Button>
          <span className="text-xs text-slate-500">
            {folder === "all"
              ? "Showing all folders · uploads go to Temp / Misc"
              : `Filtering · uploads go to ${FOLDERS.find((f) => f.key === folder)?.label ?? folder}`}
          </span>
          {folder !== "all" && items.length === 0 && !loading ? (
            <span className="w-full text-xs text-amber-700">
              Tip: switch to “All folders” if images were uploaded elsewhere, or upload into this folder.
            </span>
          ) : null}
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {loading ? (
            <div className="flex justify-center py-12">
              <Spinner />
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              message={
                folder === "all"
                  ? "No media uploaded yet. Upload your first image above."
                  : `No images in “${FOLDERS.find((f) => f.key === folder)?.label ?? folder}”. Switch to All folders or upload here.`
              }
            />
          ) : (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
              {items.map((asset) => {
                const src = mediaSrc(asset);
                const isImage = Boolean(asset.mimeType?.startsWith("image/") || src?.match(/\.(webp|png|jpe?g|gif|svg)(\?|$)/i));
                return (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => onSelect(asset)}
                    className="group relative aspect-square cursor-pointer overflow-hidden rounded-lg border border-slate-200 bg-slate-50 transition hover:ring-2 hover:ring-primary-700"
                    title={asset.fileName || asset.id}
                  >
                    {isImage && src ? (
                      // Native img avoids next/image optimizer/CDN edge cases for admin CloudFront URLs.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={src} alt={asset.altText || asset.fileName || "Media"} className="size-full object-cover" loading="lazy" />
                    ) : (
                      <span className="flex h-full items-center justify-center text-slate-400">
                        <ImageOff className="size-6" strokeWidth={1.5} />
                      </span>
                    )}
                    <span className="absolute inset-x-0 bottom-0 truncate bg-black/50 px-1.5 py-1 text-[10px] text-white opacity-0 transition group-hover:opacity-100">
                      {asset.fileName || asset.id}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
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
}: {
  label: string;
  value: { id: string; url: string } | null | undefined;
  onChange: (asset: AdminMediaAsset | null) => void;
  accept?: string;
  /** "document" shows a file-icon placeholder instead of trying to render an image preview (e.g. book PDFs). */
  kind?: "image" | "document";
  disabled?: boolean;
  /** Default media folder when opening the picker. */
  folder?: string;
}) {
  const [open, setOpen] = useState(false);
  // Optimistic preview after pick — keyed by asset id so a parent-driven clear (`value == null`) wins.
  const [picked, setPicked] = useState<{ id: string; url: string } | null>(null);
  const fromValue = value?.url?.trim() || "";
  const fromPicked = value && picked?.id === value.id ? picked.url.trim() : "";
  const previewUrl = value == null ? "" : fromValue || fromPicked;
  const showImage = kind === "image" && Boolean(previewUrl);

  return (
    <div>
      <span className="mb-1.5 block text-sm font-semibold text-slate-800">{label}</span>
      <div className="flex items-center gap-3">
        <div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-300 bg-slate-50">
          {showImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt={label || "Selected media"} className="size-full object-cover" />
          ) : (
            <ImageOff className="size-5 text-slate-300" strokeWidth={1.5} />
          )}
        </div>
        <div className="flex flex-col gap-2">
          <Button type="button" variant="secondary" disabled={disabled} onClick={() => setOpen(true)}>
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
          key={`media-picker-${folder}`}
          open
          accept={accept}
          defaultFolder={folder}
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
