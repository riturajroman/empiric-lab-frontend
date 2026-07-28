"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { ImageOff, Upload, X } from "lucide-react";
import { adminMedia, type AdminMediaAsset } from "@/lib/admin-api";
import { Button, EmptyState, Spinner } from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

const FOLDERS: { key: string; label: string }[] = [
  { key: "home", label: "Home" },
  { key: "courses", label: "Courses" },
  { key: "blog", label: "Blog" },
  { key: "resources", label: "Resources" },
  { key: "misc", label: "Misc" },
];

/** Media library browser + uploader, used from RichTextEditor's image button and any "cover image" field. */
export function MediaPickerModal({
  open,
  onClose,
  onSelect,
  accept = "image/*",
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (asset: AdminMediaAsset) => void;
  /** File input accept filter — defaults to images; pass "application/pdf" for document pickers (e.g. reference book files). */
  accept?: string;
}) {
  const isClient = useIsClient();
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<AdminMediaAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [folder, setFolder] = useState("misc");

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await adminMedia.list({ page: 1, pageSize: 60 });
        if (!cancelled) setItems(res.items);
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
  }, [open]);

  async function handleUpload(file: File) {
    setUploading(true);
    try {
      const asset = await adminMedia.upload(file, folder);
      setItems((prev) => [asset, ...prev]);
      toast.success("Image uploaded.");
    } catch (err) {
      toast.error(errorMessage(err, "Upload failed."));
    } finally {
      setUploading(false);
    }
  }

  if (!open || !isClient) return null;

  return createPortal(
    <div className="fixed inset-0 z-[180] flex items-center justify-center p-4" role="presentation">
      <button type="button" aria-label="Close" className="absolute inset-0 cursor-pointer bg-slate-900/50" onClick={onClose} />
      <div role="dialog" aria-modal="true" className="relative z-10 flex max-h-[85dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h3 className="font-heading text-base font-bold text-slate-900">Media Library</h3>
          <button type="button" onClick={onClose} aria-label="Close" className="cursor-pointer rounded-full p-1.5 text-slate-500 hover:bg-slate-100">
            <X className="size-5" strokeWidth={2} />
          </button>
        </div>

        <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-3">
          <select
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
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {loading ? (
            <div className="flex justify-center py-12">
              <Spinner />
            </div>
          ) : items.length === 0 ? (
            <EmptyState message="No media uploaded yet. Upload your first image above." />
          ) : (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
              {items.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => onSelect(asset)}
                  className="group relative aspect-square cursor-pointer overflow-hidden rounded-lg border border-slate-200 bg-slate-50 transition hover:ring-2 hover:ring-primary-700"
                  title={asset.fileName}
                >
                  {asset.mimeType?.startsWith("image/") ? (
                    <Image src={asset.thumbnailUrl || asset.url} alt={asset.altText ?? asset.fileName} fill sizes="200px" className="object-cover" />
                  ) : (
                    <span className="flex h-full items-center justify-center text-slate-400">
                      <ImageOff className="size-6" strokeWidth={1.5} />
                    </span>
                  )}
                  <span className="absolute inset-x-0 bottom-0 truncate bg-black/50 px-1.5 py-1 text-[10px] text-white opacity-0 transition group-hover:opacity-100">
                    {asset.fileName}
                  </span>
                </button>
              ))}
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
}: {
  label: string;
  value: { id: string; url: string } | null | undefined;
  onChange: (asset: AdminMediaAsset | null) => void;
  accept?: string;
  /** "document" shows a file-icon placeholder instead of trying to render an image preview (e.g. book PDFs). */
  kind?: "image" | "document";
}) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <span className="mb-1.5 block text-sm font-semibold text-slate-800">{label}</span>
      <div className="flex items-center gap-3">
        <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-300 bg-slate-50">
          {kind === "image" && value?.url ? (
            <Image src={value.url} alt="" width={80} height={80} className="size-full object-cover" />
          ) : (
            <ImageOff className="size-5 text-slate-300" strokeWidth={1.5} />
          )}
        </div>
        <div className="flex flex-col gap-2">
          <Button type="button" variant="secondary" onClick={() => setOpen(true)}>
            {value ? `Change ${kind}` : `Select ${kind}`}
          </Button>
          {value ? (
            <button type="button" onClick={() => onChange(null)} className="cursor-pointer text-left text-xs font-semibold text-red-600 hover:underline">
              Remove
            </button>
          ) : null}
        </div>
      </div>
      <MediaPickerModal
        open={open}
        accept={accept}
        onClose={() => setOpen(false)}
        onSelect={(asset) => {
          onChange(asset);
          setOpen(false);
        }}
      />
    </div>
  );
}