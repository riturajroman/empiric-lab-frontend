"use client";

import { useState } from "react";
import { FileText, Plus, Trash2 } from "lucide-react";
import { MediaPickerModal } from "@/components/admin/MediaPickerField";
import { Button } from "@/components/admin/ui";
import type { AdminMediaAsset } from "@/lib/admin-api";

export type CoursePdfItem = {
  id: string;
  url: string;
  label: string;
};

const MAX_PDFS = 10;

function mediaUrl(asset: AdminMediaAsset) {
  return (
    asset.url?.trim() ||
    asset.cloudfrontUrl?.trim() ||
    asset.thumbnailUrl?.trim() ||
    asset.cloudfrontUrlThumb?.trim() ||
    ""
  );
}

/**
 * Multi PDF picker for course brochure / curriculum (max 10).
 * Stores MediaAsset ids; URLs are for admin preview + public delivery.
 */
export function PdfMediaListField({
  label,
  hint,
  value,
  onChange,
  disabled,
  required,
  folder = "courses",
}: {
  label: string;
  hint?: string;
  value: CoursePdfItem[];
  onChange: (next: CoursePdfItem[]) => void;
  disabled?: boolean;
  required?: boolean;
  folder?: string;
}) {
  const [open, setOpen] = useState(false);
  const items = Array.isArray(value) ? value : [];
  const atMax = items.length >= MAX_PDFS;

  return (
    <div>
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="block text-sm font-semibold text-slate-800">
            {label}
            {required ? <span className="text-red-600"> *</span> : null}
          </span>
          {hint ? <p className="mt-0.5 text-xs text-slate-500">{hint}</p> : null}
        </div>
        {!disabled ? (
          <Button type="button" variant="secondary" disabled={atMax} onClick={() => setOpen(true)}>
            <Plus className="size-3.5" /> Add PDF
          </Button>
        ) : null}
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
          No PDFs yet — add at least one{required ? " (required)" : ""}. Max {MAX_PDFS}.
        </div>
      ) : (
        <ul className="space-y-2">
          {items.map((item, index) => (
            <li
              key={`${item.id}-${index}`}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5"
            >
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-primary-700">
                <FileText className="size-5" strokeWidth={2} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-900">{item.label || `PDF ${index + 1}`}</p>
                {item.url ? (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="truncate text-xs text-primary-700 hover:underline"
                  >
                    Preview
                  </a>
                ) : (
                  <p className="text-xs text-slate-500">{item.id}</p>
                )}
              </div>
              {!disabled ? (
                <button
                  type="button"
                  aria-label="Remove PDF"
                  className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-red-600 hover:bg-red-50"
                  onClick={() => onChange(items.filter((_, i) => i !== index))}
                >
                  <Trash2 className="size-4" />
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      )}

      <p className="mt-2 text-xs text-slate-500">
        {items.length}/{MAX_PDFS} PDFs
      </p>

      {open ? (
        <MediaPickerModal
          open
          accept="application/pdf,.pdf"
          defaultFolder={folder}
          onClose={() => setOpen(false)}
          onSelect={(asset) => {
            // Always bind the uploaded/picked asset to this field — even if URL
            // resolution is momentarily empty (id is what the course stores).
            if (items.some((p) => p.id === asset.id)) {
              setOpen(false);
              return;
            }
            const url = mediaUrl(asset);
            onChange(
              [
                ...items,
                {
                  id: asset.id,
                  url,
                  label: asset.altText || asset.fileName || asset.alt || `PDF ${items.length + 1}`,
                },
              ].slice(0, MAX_PDFS),
            );
            setOpen(false);
          }}
        />
      ) : null}
    </div>
  );
}
