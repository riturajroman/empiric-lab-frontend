"use client";

import { useState } from "react";
import {
  FileText,
  FileSpreadsheet,
  FileAudio,
  FileVideo,
  File,
  ImageIcon,
} from "lucide-react";

export type MediaFileType = "image" | "pdf" | "doc" | "sheet" | "audio" | "video" | "file";

export function getMediaAssetMeta(asset: {
  mimeType?: string | null;
  fileName?: string | null;
  url?: string | null;
  cloudfrontUrl?: string | null;
  s3Key?: string | null;
}): {
  type: MediaFileType;
  badge: string;
  label: string;
  isImage: boolean;
} {
  const mime = (asset.mimeType || "").toLowerCase().trim();
  const name = (asset.fileName || asset.s3Key || asset.cloudfrontUrl || asset.url || "").toLowerCase().trim();

  if (mime.startsWith("image/") || /\.(webp|png|jpe?g|gif|svg|avif|bmp|ico)(\?|$)/i.test(name)) {
    const ext = name.split(".").pop()?.split("?")[0]?.toUpperCase() || "IMG";
    return { type: "image", badge: ext.slice(0, 4), label: "Image", isImage: true };
  }

  if (mime === "application/pdf" || name.endsWith(".pdf") || name.includes(".pdf?")) {
    return { type: "pdf", badge: "PDF", label: "PDF Document", isImage: false };
  }

  if (
    mime.includes("word") ||
    mime.includes("officedocument.wordprocessingml") ||
    /\.(docx?|rtf)(\?|$)/i.test(name)
  ) {
    const ext = name.endsWith(".doc") ? "DOC" : "DOCX";
    return { type: "doc", badge: ext, label: "Word Document", isImage: false };
  }

  if (
    mime.includes("spreadsheet") ||
    mime.includes("excel") ||
    mime.includes("csv") ||
    /\.(xlsx?|csv)(\?|$)/i.test(name)
  ) {
    const ext = name.endsWith(".csv") ? "CSV" : "XLSX";
    return { type: "sheet", badge: ext, label: "Spreadsheet", isImage: false };
  }

  if (mime.startsWith("audio/") || /\.(mp3|wav|ogg|m4a|aac|weba)(\?|$)/i.test(name)) {
    return { type: "audio", badge: "AUDIO", label: "Audio file", isImage: false };
  }

  if (mime.startsWith("video/") || /\.(mp4|webm|mov|avi|ogv|mkv)(\?|$)/i.test(name)) {
    return { type: "video", badge: "VIDEO", label: "Video file", isImage: false };
  }

  const ext = name.split(".").pop()?.split("?")[0]?.toUpperCase() || "FILE";
  return { type: "file", badge: ext.slice(0, 4), label: "File", isImage: false };
}

export function MediaFileTile({
  asset,
  className = "",
}: {
  asset: {
    id: string;
    fileName?: string | null;
    mimeType?: string | null;
    url?: string | null;
    thumbnailUrl?: string | null;
    cloudfrontUrl?: string | null;
    cloudfrontUrlThumb?: string | null;
    altText?: string | null;
    s3Key?: string | null;
  };
  className?: string;
}) {
  const meta = getMediaAssetMeta(asset);
  const primaryThumb = asset.thumbnailUrl || asset.cloudfrontUrlThumb || asset.url || asset.cloudfrontUrl || null;
  const fallbackUrl = asset.url || asset.cloudfrontUrl || null;
  const [imgSrc, setImgSrc] = useState<string | null>(primaryThumb);
  const [hasError, setHasError] = useState(false);

  function handleImageError() {
    if (imgSrc !== fallbackUrl && fallbackUrl) {
      // Try fallback full resolution URL
      setImgSrc(fallbackUrl);
    } else {
      setHasError(true);
    }
  }

  const displayName = asset.altText || asset.fileName || asset.s3Key?.split("/").pop() || asset.id;

  if (meta.isImage && imgSrc && !hasError) {
    return (
      <div className={`relative size-full overflow-hidden bg-slate-100 ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imgSrc}
          alt={displayName}
          onError={handleImageError}
          loading="lazy"
          className="size-full object-cover transition duration-200 group-hover:scale-105"
        />
      </div>
    );
  }

  // Non-image or image fallback: clean, high-contrast dedicated tile
  if (meta.type === "pdf") {
    return (
      <div className={`flex size-full flex-col items-center justify-center bg-linear-to-b from-rose-50 to-red-100/70 p-2 text-red-700 ${className}`}>
        <span className="absolute right-1.5 top-1.5 rounded bg-red-600 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-white shadow-xs">
          PDF
        </span>
        <div className="flex size-10 items-center justify-center rounded-xl bg-white text-red-600 shadow-xs ring-1 ring-red-200">
          <FileText className="size-5.5" strokeWidth={2} />
        </div>
        <p className="mt-2 w-full truncate px-1 text-center text-[11px] font-semibold text-slate-800">
          {displayName}
        </p>
      </div>
    );
  }

  if (meta.type === "doc") {
    return (
      <div className={`flex size-full flex-col items-center justify-center bg-linear-to-b from-blue-50 to-indigo-100/70 p-2 text-blue-700 ${className}`}>
        <span className="absolute right-1.5 top-1.5 rounded bg-blue-600 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-white shadow-xs">
          {meta.badge}
        </span>
        <div className="flex size-10 items-center justify-center rounded-xl bg-white text-blue-600 shadow-xs ring-1 ring-blue-200">
          <FileText className="size-5.5" strokeWidth={2} />
        </div>
        <p className="mt-2 w-full truncate px-1 text-center text-[11px] font-semibold text-slate-800">
          {displayName}
        </p>
      </div>
    );
  }

  if (meta.type === "sheet") {
    return (
      <div className={`flex size-full flex-col items-center justify-center bg-linear-to-b from-emerald-50 to-teal-100/70 p-2 text-emerald-700 ${className}`}>
        <span className="absolute right-1.5 top-1.5 rounded bg-emerald-600 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-white shadow-xs">
          {meta.badge}
        </span>
        <div className="flex size-10 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-xs ring-1 ring-emerald-200">
          <FileSpreadsheet className="size-5.5" strokeWidth={2} />
        </div>
        <p className="mt-2 w-full truncate px-1 text-center text-[11px] font-semibold text-slate-800">
          {displayName}
        </p>
      </div>
    );
  }

  if (meta.type === "audio") {
    return (
      <div className={`flex size-full flex-col items-center justify-center bg-linear-to-b from-purple-50 to-purple-100/70 p-2 text-purple-700 ${className}`}>
        <span className="absolute right-1.5 top-1.5 rounded bg-purple-600 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-white shadow-xs">
          AUDIO
        </span>
        <div className="flex size-10 items-center justify-center rounded-xl bg-white text-purple-600 shadow-xs ring-1 ring-purple-200">
          <FileAudio className="size-5.5" strokeWidth={2} />
        </div>
        <p className="mt-2 w-full truncate px-1 text-center text-[11px] font-semibold text-slate-800">
          {displayName}
        </p>
      </div>
    );
  }

  if (meta.type === "video") {
    return (
      <div className={`flex size-full flex-col items-center justify-center bg-linear-to-b from-violet-50 to-indigo-100/70 p-2 text-violet-700 ${className}`}>
        <span className="absolute right-1.5 top-1.5 rounded bg-violet-600 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-white shadow-xs">
          VIDEO
        </span>
        <div className="flex size-10 items-center justify-center rounded-xl bg-white text-violet-600 shadow-xs ring-1 ring-violet-200">
          <FileVideo className="size-5.5" strokeWidth={2} />
        </div>
        <p className="mt-2 w-full truncate px-1 text-center text-[11px] font-semibold text-slate-800">
          {displayName}
        </p>
      </div>
    );
  }

  // Fallback for image load failure or generic file
  return (
    <div className={`flex size-full flex-col items-center justify-center bg-slate-100 p-2 text-slate-600 ${className}`}>
      <span className="absolute right-1.5 top-1.5 rounded bg-slate-600 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-white shadow-xs">
        {meta.isImage ? "IMG" : meta.badge}
      </span>
      <div className="flex size-10 items-center justify-center rounded-xl bg-white text-slate-500 shadow-xs ring-1 ring-slate-200">
        {meta.isImage ? <ImageIcon className="size-5.5" strokeWidth={1.75} /> : <File className="size-5.5" strokeWidth={1.75} />}
      </div>
      <p className="mt-2 w-full truncate px-1 text-center text-[11px] font-medium text-slate-700">
        {displayName}
      </p>
    </div>
  );
}
