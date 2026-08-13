"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { scrollToHashId } from "@/components/ui/HashScrollLink";
import { firstHashId } from "@/lib/contact-href";

/**
 * After a cross-page navigation to `/path#section`, scroll to the target once
 * the destination has painted. Same-page clicks are handled by HashScrollLink.
 */
export default function HashScrollOnLoad() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const id = firstHashId(window.location.hash);
    if (!id) return;

    let cancelled = false;
    let attempts = 0;

    const run = () => {
      if (cancelled) return;
      const el = document.getElementById(id);
      if (el) {
        scrollToHashId(`#${id}`, "smooth");
        return;
      }
      attempts += 1;
      if (attempts < 24) window.requestAnimationFrame(run);
    };

    const t = window.setTimeout(run, 40);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [pathname]);

  return null;
}
