"use client";

import { useState } from "react";
import Image from "next/image";
import { Loader2, Share2 } from "lucide-react";
import type { CourseCertificateSidebarData } from "@/types/courses";

type ShareStatus = "idle" | "sharing" | "done" | "error";

async function getCertificateFile(imagePath: string, fileName: string) {
  const absoluteUrl = new URL(imagePath, window.location.origin).href;
  const response = await fetch(absoluteUrl);
  if (!response.ok) throw new Error("Could not load certificate image");
  const blob = await response.blob();
  const type = blob.type || "image/png";
  return new File([blob], fileName, { type });
}

async function copyCertificateImage(file: File) {
  if (typeof ClipboardItem === "undefined" || !navigator.clipboard?.write) {
    return false;
  }

  try {
    await navigator.clipboard.write([
      new ClipboardItem({
        [file.type]: Promise.resolve(file),
      }),
    ]);
    return true;
  } catch {
    return false;
  }
}

function openLinkedInComposer(message: string, pageUrl: string) {
  const text = `${message}\n\n${pageUrl}`;
  const href = `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(text)}`;
  window.open(href, "_blank", "noopener,noreferrer");
}

export default function CourseCertificateCard({ data }: { data: CourseCertificateSidebarData }) {
  const [status, setStatus] = useState<ShareStatus>("idle");
  const [hint, setHint] = useState("");

  async function handleShare() {
    if (status === "sharing") return;

    setStatus("sharing");
    setHint("");

    const pageUrl = window.location.href;
    const fileName =
      data.image.split("/").pop()?.replace(/\s+/g, "-") ||
      "course-certificate.png";

    try {
      const file = await getCertificateFile(data.image, fileName);
      const sharePayload = {
        files: [file],
        title: data.shareTitle,
        text: data.shareMessage,
        url: pageUrl,
      };

      // Prefer native share sheet (mobile / supporting desktop) so user can pick LinkedIn with image + message.
      if (typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share(sharePayload);
          setStatus("done");
          setHint("Shared successfully");
          window.setTimeout(() => {
            setStatus("idle");
            setHint("");
          }, 2200);
          return;
        } catch (error) {
          if (error instanceof DOMException && error.name === "AbortError") {
            setStatus("idle");
            return;
          }
        }
      }

      // Desktop LinkedIn: open composer with message prefilled, copy image for one-paste attach.
      const imageCopied = await copyCertificateImage(file);
      openLinkedInComposer(data.shareMessage, pageUrl);

      setStatus("done");
      setHint(
        imageCopied
          ? "Message ready — paste certificate with ⌘/Ctrl+V"
          : "LinkedIn opened with your message",
      );
      window.setTimeout(() => {
        setStatus("idle");
        setHint("");
      }, 4500);
    } catch {
      openLinkedInComposer(data.shareMessage, pageUrl);
      setStatus("error");
      setHint("LinkedIn opened — add your certificate image manually");
      window.setTimeout(() => {
        setStatus("idle");
        setHint("");
      }, 4000);
    }
  }

  return (
    <aside className="flex w-full flex-col overflow-hidden rounded-[21px] bg-linear-to-b from-[#CDE2FF]/55 via-white to-white">
      <div className="relative aspect-410/308 w-full shrink-0 bg-[#E8F1FC]">
        <div className="absolute inset-3 sm:inset-4">
          <Image
            src={data.image}
            alt={data.imageAlt}
            fill
            sizes="(min-width: 1024px) 410px, (min-width: 768px) 40vw, 100vw"
            className="object-contain object-center"
            priority={false}
            loading="eager"
          />
        </div>
      </div>

      <div className="flex flex-col gap-2 px-5 pt-4 pb-5 sm:px-6 sm:pt-5 sm:pb-6">
        <button
          type="button"
          onClick={handleShare}
          disabled={status === "sharing"}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary-700 px-8 py-3 text-base font-medium tracking-tight text-white transition hover:bg-primary-500 disabled:cursor-wait disabled:opacity-80 cursor-pointer"
        >
          {status === "sharing" ? (
            <Loader2 className="size-4 animate-spin" strokeWidth={2.4} />
          ) : (
            <Share2 className="size-4" strokeWidth={2.2} />
          )}
          {status === "sharing" ? "Preparing share…" : data.ctaLabel}
        </button>

        {hint ? (
          <p
            className={`text-center text-xs font-medium ${
              status === "error" ? "text-secondary-700" : "text-primary-700"
            }`}
            role="status"
            aria-live="polite"
          >
            {hint}
          </p>
        ) : null}
      </div>
    </aside>
  );
}
