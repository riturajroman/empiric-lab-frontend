"use client";

import { useState } from "react";
import Image from "next/image";
import { Play, Volume2, Video, Clock, User, Mic, X, Radio } from "lucide-react";
import type { PodcastItem } from "@/types/podcasts";
import { resolvePodcastMedia } from "@/lib/embed-player";

export function PodcastCard({ podcast }: { podcast: PodcastItem }) {
  const [player, setPlayer] = useState<"closed" | "preview" | "playing">("closed");

  const isVideo = podcast.kind === "video";
  const cover = podcast.coverImageUrl || podcast.heroImageUrl;
  const rawMedia = podcast.mediaUrl || podcast.embedUrl || null;
  const resolved = resolvePodcastMedia(rawMedia, podcast.kind);

  return (
    <>
      <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-xl">
        {/* Cover / Media Area */}
        <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
          {cover ? (
            <Image
              src={cover}
              alt={podcast.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-primary-900 via-slate-900 to-secondary-900 p-6 text-center">
              <div className="flex flex-col items-center">
                <div className="flex size-14 items-center justify-center rounded-2xl bg-white/10 text-white backdrop-blur-xs">
                  {isVideo ? (
                    <Video className="size-7" />
                  ) : (
                    <Mic className="size-7" />
                  )}
                </div>
                <span className="mt-3 font-heading text-xs font-semibold uppercase tracking-wider text-white/80">
                  {podcast.categoryLabel || "Empiric Podcast"}
                </span>
              </div>
            </div>
          )}

          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-linear-to-t from-slate-950/80 via-transparent to-transparent opacity-80" />

          {/* Top Badges */}
          <div className="absolute left-3 top-3 right-3 flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide shadow-xs ${
                isVideo
                  ? "bg-rose-600/90 text-white backdrop-blur-xs"
                  : "bg-emerald-600/90 text-white backdrop-blur-xs"
              }`}
            >
              {isVideo ? (
                <Video className="size-3" />
              ) : (
                <Radio className="size-3" />
              )}
              {isVideo ? "Video Episode" : "Audio Episode"}
            </span>

            {podcast.episodeLabel && (
              <span className="rounded-full bg-slate-900/80 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
                {podcast.episodeLabel}
              </span>
            )}
          </div>

          {/* Play Button Trigger Overlay */}
          <div className="absolute inset-0 flex items-center justify-center">
            <button
              type="button"
              onClick={() => setPlayer("preview")}
              aria-label={`Play ${podcast.title}`}
              className="flex size-12 cursor-pointer items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-lg backdrop-blur-xs transition-all duration-300 group-hover:scale-110 group-hover:bg-primary-700 group-hover:text-white"
            >
              {isVideo ? (
                <Play className="size-5 fill-current ml-0.5" />
              ) : (
                <Volume2 className="size-5" />
              )}
            </button>
          </div>

          {/* Bottom Duration Badge */}
          {podcast.durationLabel && (
            <div className="absolute bottom-2.5 right-3 flex items-center gap-1 rounded-md bg-slate-950/80 px-2 py-0.5 text-[11px] font-medium text-white/90 backdrop-blur-xs">
              <Clock className="size-3" />
              {podcast.durationLabel}
            </div>
          )}
        </div>

        {/* Content Area */}
        <div className="flex flex-1 flex-col p-5">
          {/* Category */}
          {podcast.categoryLabel && (
            <span className="text-xs font-bold uppercase tracking-wider text-primary-700">
              {podcast.categoryLabel}
            </span>
          )}

          {/* Title */}
          <h3 className="mt-1.5 font-heading text-lg font-bold text-slate-900 line-clamp-2 group-hover:text-primary-700 transition">
            {podcast.title}
          </h3>

          {/* Description */}
          {podcast.description && (
            <p className="mt-2 text-sm text-slate-600 line-clamp-2 leading-relaxed">
              {podcast.description}
            </p>
          )}

          {/* Guest / Speaker Info */}
          {podcast.guestName && (
            <div className="mt-4 flex items-center gap-2 text-xs font-medium text-slate-700">
              <div className="flex size-6 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                <User className="size-3.5" />
              </div>
              <span className="truncate">Speaker: {podcast.guestName}</span>
            </div>
          )}

          {/* Spacer */}
          <div className="mt-auto pt-4">
            <button
              type="button"
              onClick={() => setPlayer("preview")}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-800 transition hover:border-primary-700 hover:bg-primary-700 hover:text-white cursor-pointer"
            >
              {isVideo ? (
                <>
                  <Play className="size-3.5 fill-current" /> Watch Episode
                </>
              ) : (
                <>
                  <Volume2 className="size-3.5" /> Listen Now
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Universal Audio/Video Player Modal */}
      {player !== "closed" && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setPlayer("closed")}
        >
          <div
            className="relative w-full max-w-3xl overflow-hidden rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4 bg-slate-900/90">
              <div className="min-w-0 pr-4">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase ${
                      isVideo
                        ? "bg-rose-500/20 text-rose-300"
                        : "bg-emerald-500/20 text-emerald-300"
                    }`}
                  >
                    {isVideo ? "Video Episode" : "Audio Episode"}
                  </span>
                  {podcast.episodeLabel && (
                    <span className="text-xs text-slate-400">
                      {podcast.episodeLabel}
                    </span>
                  )}
                </div>
                <h3 className="mt-1 truncate font-heading text-base font-bold text-white">
                  {podcast.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPlayer("closed")}
                className="flex size-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition cursor-pointer"
                aria-label="Close player"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Media Viewport */}
            <div className="p-4 sm:p-6 bg-slate-950 flex flex-col items-center justify-center min-h-60">
              {!resolved ? (
                <p className="text-sm text-slate-400">
                  Media source unavailable.
                </p>
              ) : resolved.type === "iframe" ? (
                player === "playing" ? (
                  <div className="relative aspect-video max-h-[70vh] w-full overflow-hidden rounded-xl shadow-inner">
                    <iframe
                      src={resolved.embedUrl}
                      title={podcast.title}
                      className="h-full w-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <div className="max-w-sm space-y-4 text-center text-sm leading-relaxed text-slate-300">
                    <p>Loading this player connects to an external provider that may use its own cookies.</p>
                    <button
                      type="button"
                      onClick={() => setPlayer("playing")}
                      className="min-h-10 cursor-pointer rounded-lg bg-primary-700 px-4 py-2 font-semibold text-white hover:bg-primary-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      Load external player
                    </button>
                  </div>
                )
              ) : resolved.type === "direct-video" ? (
                /* Direct Video Player (MP4, WebM, etc.) */
                <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black shadow-inner">
                  <video
                    src={resolved.src}
                    controls
                    autoPlay
                    className="h-full w-full object-contain"
                  />
                </div>
              ) : (
                /* Direct Audio Player Mode (MP3, WAV, etc.) */
                <div className="w-full max-w-xl space-y-6 py-4">
                  <div className="flex items-center gap-4">
                    <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-slate-800 shadow-md">
                      {cover ? (
                        <Image
                          src={cover}
                          alt={podcast.title}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-primary-400">
                          <Mic className="size-8" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wider text-primary-400">
                        {podcast.categoryLabel}
                      </p>
                      <h4 className="mt-0.5 truncate font-heading text-lg font-bold text-white">
                        {podcast.title}
                      </h4>
                      {podcast.guestName && (
                        <p className="text-xs text-slate-400">
                          Speaker: {podcast.guestName}
                        </p>
                      )}
                    </div>
                  </div>

                  <audio
                    src={resolved.src}
                    controls
                    autoPlay
                    className="w-full accent-primary-500"
                  />
                </div>
              )}
            </div>

            {/* Footer with Description */}
            {podcast.description && (
              <div className="border-t border-slate-800 bg-slate-900/90 px-5 py-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Episode Notes
                </p>
                <p className="mt-1 text-xs text-slate-300 leading-relaxed max-h-24 overflow-y-auto">
                  {podcast.description}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
