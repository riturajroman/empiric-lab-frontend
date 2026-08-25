"use client";

import { useState, useRef, useEffect } from "react";
import {
  Upload,
  Link as LinkIcon,
  Volume2,
  Video,
  X,
  FileAudio,
  FileVideo,
} from "lucide-react";
import { adminMedia, type AdminMediaAsset } from "@/lib/admin-api";
import { Button, Field, Input, Spinner } from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { MediaPickerModal } from "@/components/admin/MediaPickerField";
import { resolvePodcastMedia } from "@/lib/embed-player";

export type AudioVideoPickerFieldProps = {
  label: string;
  kind: "audio" | "video";
  mediaId: string | null;
  embedUrl: string | null;
  onChange: (val: { mediaId: string | null; embedUrl: string | null }) => void;
  hint?: string;
};

export function AudioVideoPickerField({
  label,
  kind,
  mediaId,
  embedUrl,
  onChange,
  hint,
}: AudioVideoPickerFieldProps) {
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Active mode: "s3" or "external"
  const [userMode, setUserMode] = useState<"s3" | "external" | null>(null);
  const mode = userMode ?? (embedUrl && !mediaId ? "external" : "s3");

  const [uploading, setUploading] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [currentAsset, setCurrentAsset] = useState<AdminMediaAsset | null>(null);

  // Fetch asset details when mediaId is present
  useEffect(() => {
    if (!mediaId) {
      return;
    }
    let cancelled = false;
    adminMedia
      .list({ pageSize: 100 })
      .then((res) => {
        if (cancelled) return;
        const match = res.items.find((i) => i.id === mediaId);
        if (match) setCurrentAsset(match);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [mediaId]);

  async function handleFileUpload(file: File) {
    if (!file) return;
    setUploading(true);
    try {
      const asset = await adminMedia.uploadLarge(file, "podcasts");
      setCurrentAsset(asset);
      onChange({ mediaId: asset.id, embedUrl: null });
      toast.success(
        `${kind === "audio" ? "Audio" : "Video"} file uploaded to S3 successfully`,
      );
    } catch (err) {
      toast.error(errorMessage(err, "Failed to upload file"));
    } finally {
      setUploading(false);
    }
  }

  function handleSelectFromLibrary(asset: AdminMediaAsset) {
    setCurrentAsset(asset);
    onChange({ mediaId: asset.id, embedUrl: null });
    setPickerOpen(false);
  }

  function handleClear() {
    setCurrentAsset(null);
    onChange({ mediaId: null, embedUrl: null });
  }

  const resolved = embedUrl ? resolvePodcastMedia(embedUrl, kind) : null;
  const activeAsset = mediaId ? currentAsset : null;

  return (
    <Field label={label} hint={hint}>
      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
        {/* Source Toggle */}
        <div className="flex items-center gap-1.5 rounded-lg bg-slate-200/80 p-1 w-fit">
          <button
            type="button"
            onClick={() => {
              setUserMode("s3");
              if (embedUrl) onChange({ mediaId: null, embedUrl: null });
            }}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              mode === "s3"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Upload className="size-3.5" />
            CloudFront / S3 Upload
          </button>
          <button
            type="button"
            onClick={() => {
              setUserMode("external");
              if (mediaId) onChange({ mediaId: null, embedUrl: null });
            }}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              mode === "external"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <LinkIcon className="size-3.5" />
            External Link / Embed
          </button>
        </div>

        {/* S3 Upload Mode */}
        {mode === "s3" && (
          <div className="space-y-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept={
                kind === "audio"
                  ? "audio/*,.mp3,.m4a,.wav,.aac,.ogg,.weba"
                  : "video/*,.mp4,.webm,.mov,.ogv"
              }
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleFileUpload(file);
                e.target.value = "";
              }}
            />

            {mediaId && activeAsset ? (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                      {kind === "audio" ? (
                        <Volume2 className="size-5" />
                      ) : (
                        <Video className="size-5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-900">
                        {activeAsset.fileName}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {(activeAsset.sizeBytes / (1024 * 1024)).toFixed(2)} MB
                        · S3 / CloudFront
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className="text-xs text-slate-600 hover:text-slate-900"
                    >
                      Replace
                    </Button>
                    <button
                      type="button"
                      onClick={handleClear}
                      aria-label="Remove media"
                      className="flex size-7 items-center justify-center rounded-md text-slate-400 hover:bg-slate-200/60 hover:text-slate-600 cursor-pointer"
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                </div>

                {/* Preview player */}
                <div className="mt-2.5 pt-2.5 border-t border-emerald-200/60">
                  {kind === "audio" ? (
                    <audio
                      src={activeAsset.url}
                      controls
                      className="w-full h-8 rounded"
                    />
                  ) : (
                    <video
                      src={activeAsset.url}
                      controls
                      className="max-h-48 w-full rounded-lg bg-black object-contain"
                    />
                  )}
                </div>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="w-full sm:w-auto gap-2 bg-white text-xs font-medium cursor-pointer"
                >
                  {uploading ? (
                    <>
                      <Spinner className="size-3.5" />
                      Uploading ({kind === "audio" ? "Audio" : "Video"})...
                    </>
                  ) : (
                    <>
                      {kind === "audio" ? (
                        <FileAudio className="size-3.5 text-primary-700" />
                      ) : (
                        <FileVideo className="size-3.5 text-primary-700" />
                      )}
                      Upload {kind === "audio" ? "MP3 / Audio" : "MP4 / Video"}
                    </>
                  )}
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setPickerOpen(true)}
                  className="w-full sm:w-auto text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Select from Media Library
                </Button>
                <span className="text-[11px] text-slate-400">Max 500 MB</span>
              </div>
            )}
          </div>
        )}

        {/* External Link Mode */}
        {mode === "external" && (
          <div className="space-y-2">
            <Input
              type="url"
              placeholder={
                kind === "audio"
                  ? "https://open.spotify.com/episode/... or https://cdn.example.com/audio.mp3"
                  : "https://www.youtube.com/watch?v=... or https://cdn.example.com/video.mp4"
              }
              value={embedUrl ?? ""}
              onChange={(e) => {
                const val = e.target.value.trim();
                onChange({ mediaId: null, embedUrl: val ? val : null });
              }}
              className="bg-white text-xs"
            />
            <p className="text-[11px] text-slate-500">
              {kind === "audio"
                ? "Enter a direct MP3 stream URL, podcast link, or audio source."
                : "Enter a YouTube video URL or direct MP4 stream URL."}
            </p>

            {/* Embed live preview */}
            {resolved && (
              <div className="mt-2 overflow-hidden rounded-lg border border-slate-200 bg-black aspect-video max-h-56 flex items-center justify-center">
                {resolved.type === "iframe" ? (
                  <iframe
                    src={resolved.embedUrl}
                    title="Media Preview"
                    className="h-full w-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                ) : resolved.type === "direct-video" ? (
                  <video
                    src={resolved.src}
                    controls
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <div className="p-4 w-full flex items-center justify-center bg-slate-900">
                    <audio src={resolved.src} controls className="w-full" />
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <MediaPickerModal
        open={pickerOpen}
        defaultFolder="podcasts"
        accept={kind === "audio" ? "audio/*" : "video/*"}
        onSelect={handleSelectFromLibrary}
        onClose={() => setPickerOpen(false)}
      />
    </Field>
  );
}
