"use client";

import { useState, useSyncExternalStore, type MouseEvent, type ReactNode } from "react";
import { Check, Link2, Share2 } from "lucide-react";

type InnerBlogShareLinksProps = {
  title: string;
  shareCount: string;
};

type Platform = {
  id: string;
  label: string;
  className: string;
  icon: ReactNode;
  buildHref: (url: string, title: string) => string;
};

const PLATFORMS: Platform[] = [
  {
    id: "facebook",
    label: "Share on Facebook",
    className: "bg-[#1877F2] hover:brightness-110",
    buildHref: (url) =>
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    icon: (
      <svg viewBox="0 0 24 24" className="size-3 fill-white" aria-hidden>
        <path d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H8v3h2v7h3v-7h2.6l.4-3H13v-2c0-.6.4-1 1-1Z" />
      </svg>
    ),
  },
  {
    id: "linkedin",
    label: "Share on LinkedIn",
    className: "bg-[#0A66C2] hover:brightness-110",
    buildHref: (url, title) =>
      `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(`${title}\n\n${url}`)}`,
    icon: (
      <svg viewBox="0 0 24 24" className="size-3 fill-white" aria-hidden>
        <path d="M6.5 9.5H4V21h2.5V9.5ZM5.25 3A1.75 1.75 0 1 0 5.26 6.5 1.75 1.75 0 0 0 5.25 3ZM20 21h-2.5v-5.6c0-1.33-.48-2.24-1.7-2.24-.93 0-1.48.62-1.72 1.22-.09.22-.11.52-.11.83V21H11.5s.03-9.6 0-10.6H14v1.5c.33-.52 1.07-1.76 2.9-1.76 2.12 0 3.7 1.38 3.7 4.36V21Z" />
      </svg>
    ),
  },
  {
    id: "x",
    label: "Share on X",
    className: "bg-[#0A0A0A] hover:brightness-125",
    buildHref: (url, title) =>
      `https://x.com/intent/post?text=${encodeURIComponent(`${title}\n${url}`)}`,
    icon: (
      <svg viewBox="0 0 24 24" className="size-3 fill-white" aria-hidden>
        <path d="M18.9 3H21l-6.5 7.4L22 21h-5.6l-4.4-5.7L6.7 21H4.6l7-8L2 3h5.7l4 5.2L18.9 3Zm-1 16.5h1.6L7.2 4.4H5.5L17.9 19.5Z" />
      </svg>
    ),
  },
  {
    id: "whatsapp",
    label: "Share on WhatsApp",
    className: "bg-[#25D366] hover:brightness-110",
    buildHref: (url, title) =>
      `https://wa.me/?text=${encodeURIComponent(`${title}\n${url}`)}`,
    icon: (
      <svg viewBox="0 0 24 24" className="size-3.5 fill-white" aria-hidden>
        <path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.9L2 22l5.25-1.38A9.9 9.9 0 1 0 12.04 2Zm0 1.8a8.1 8.1 0 0 1 6.85 12.3l-.3.47.18.54.74 2.28-2.35-.62-.5.16a8.1 8.1 0 0 1-11.7-7 8.1 8.1 0 0 1 7.08-8.13Zm-2.9 4.5c-.2-.44-.4-.45-.59-.46h-.5c-.17 0-.45.07-.68.33s-.9.88-.9 2.14.92 2.48 1.05 2.65a9.2 9.2 0 0 0 3.84 3.2 4.3 4.3 0 0 0 2.5.5c.39-.05 1.2-.49 1.37-1 .17-.49.17-.91.12-.99-.05-.09-.18-.14-.38-.24s-1.17-.58-1.35-.64-.31-.1-.44.1-.5.64-.62.77-.23.15-.43.05a6.6 6.6 0 0 1-1.94-1.2 7.3 7.3 0 0 1-1.35-1.68c-.14-.24 0-.37.11-.49.1-.1.23-.26.34-.39.12-.13.15-.22.23-.37.08-.15.04-.28-.02-.39-.06-.1-.44-1.06-.6-1.45Z" />
      </svg>
    ),
  },
];

function getShareUrl() {
  const { origin, pathname, search } = window.location;
  return `${origin}${pathname}${search}`;
}

function subscribe() {
  return () => {};
}

function canNativeShare() {
  return typeof navigator !== "undefined" && typeof navigator.share === "function";
}

export default function InnerBlogShareLinks({ title, shareCount }: InnerBlogShareLinksProps) {
  const pageUrl = useSyncExternalStore(subscribe, getShareUrl, () => "");
  const supportsNativeShare = useSyncExternalStore(subscribe, canNativeShare, () => false);
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    const url = pageUrl || (typeof window !== "undefined" ? getShareUrl() : "");
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link", url);
    }
  }

  async function shareNative() {
    const url = pageUrl || getShareUrl();
    try {
      await navigator.share({ title, text: title, url });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      await copyLink();
    }
  }

  function ensureHref(event: MouseEvent<HTMLAnchorElement>, platform: Platform) {
    if (pageUrl) return;
    event.preventDefault();
    const url = getShareUrl();
    window.open(platform.buildHref(url, title), "_blank", "noopener,noreferrer");
  }

  return (
    <div className="inline-flex flex-wrap items-center gap-2.5">
      {shareCount ? (
        <>
          <span className="text-sm text-slate-500">{shareCount}</span>
          <span className="hidden h-3.5 w-px bg-slate-200 sm:inline-block" aria-hidden />
        </>
      ) : null}
      <span className="text-sm font-medium text-slate-600">Share</span>
      <div className="inline-flex items-center gap-1.5">
        {supportsNativeShare && (
          <button
            type="button"
            aria-label="Share via device"
            onClick={() => void shareNative()}
            className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full bg-secondary-700 text-white transition hover:brightness-110"
          >
            <Share2 className="size-3.5" strokeWidth={2.25} />
          </button>
        )}

        {PLATFORMS.map((platform) => {
          const href = pageUrl ? platform.buildHref(pageUrl, title) : "#";
          return (
            <a
              key={platform.id}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={platform.label}
              onClick={(e) => ensureHref(e, platform)}
              className={`inline-flex size-7 cursor-pointer items-center justify-center rounded-full transition ${platform.className}`}
            >
              {platform.icon}
            </a>
          );
        })}

        <button
          type="button"
          aria-label={copied ? "Link copied" : "Copy link"}
          onClick={() => void copyLink()}
          className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full bg-slate-600 text-white transition hover:brightness-110"
        >
          {copied ? (
            <Check className="size-3.5" strokeWidth={2.5} />
          ) : (
            <Link2 className="size-3.5" strokeWidth={2.25} />
          )}
        </button>
      </div>
    </div>
  );
}
