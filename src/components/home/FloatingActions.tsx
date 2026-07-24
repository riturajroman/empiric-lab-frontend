"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

/** Same number as footer / contact: +91 73 38 38 6668 */
const WHATSAPP_HREF = "https://wa.me/917338386668";

/**
 * Floating WhatsApp (left) + scroll-to-top (right).
 * Offset clears the fixed bottom ContactBar (h-10 / sm:h-11).
 */
export default function FloatingActions() {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 320);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-60 flex items-end justify-between px-3 pb-13 sm:px-5 sm:pb-15 lg:px-6">
      {/* WhatsApp — bottom left */}
      <a
        href={WHATSAPP_HREF}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="group pointer-events-auto relative inline-flex size-11 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_8px_24px_rgba(37,211,102,0.45)] transition duration-300 hover:scale-105 hover:bg-[#1EBE57] hover:shadow-[0_10px_28px_rgba(37,211,102,0.55)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366] active:scale-95 sm:size-12 lg:size-13"
      >
        <span
          aria-hidden
          className="absolute inset-0 animate-ping rounded-full bg-[#25D366]/35 [animation-duration:2.4s]"
        />
        <WhatsAppIcon className="relative size-[1.35rem] sm:size-6 lg:size-[1.65rem]" />
      </a>

      {/* Scroll to top — bottom right */}
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Scroll to top"
        tabIndex={showTop ? 0 : -1}
        className={`pointer-events-auto inline-flex size-11 items-center justify-center rounded-full bg-primary-700 text-white shadow-[0_8px_24px_rgba(29,89,171,0.4)] transition duration-300 hover:scale-105 hover:bg-[#174a91] hover:shadow-[0_10px_28px_rgba(29,89,171,0.5)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700 active:scale-95 sm:size-12 lg:size-13 cursor-pointer ${
          showTop
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-3 opacity-0"
        }`}
      >
        <ArrowUp className="size-5 sm:size-[1.35rem] lg:size-6" strokeWidth={2.4} />
      </button>
    </div>
  );
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      className={className}
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}
