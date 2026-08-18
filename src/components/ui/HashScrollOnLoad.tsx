"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { scrollToHashId } from "@/components/ui/HashScrollLink";
import { firstHashId } from "@/lib/contact-href";

/**
 * After cross-page navigation to `/path#section`, reliably scroll to the target
 * once the destination component mounts and hydrates.
 *
 * If the URL has no hash (e.g. clicking "Contact" in header -> `/contact-us`),
 * it does not scroll, preserving top-of-page position.
 */
export default function HashScrollOnLoad() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Prevent browser native scrollRestoration from resetting scroll after hydration
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    const id = firstHashId(window.location.hash);
    if (!id) return;

    let cancelled = false;
    const startTime = Date.now();

    const checkAndScroll = () => {
      if (cancelled) return;
      const el = document.getElementById(id);
      if (el) {
        scrollToHashId(`#${id}`, "smooth");
        return;
      }
      // Retry up to 3 seconds for slower devices / async SSR hydration
      if (Date.now() - startTime < 3000) {
        requestAnimationFrame(checkAndScroll);
      }
    };

    const timer = setTimeout(checkAndScroll, 60);

    const onPageLoad = () => {
      if (!cancelled && document.getElementById(id)) {
        scrollToHashId(`#${id}`, "smooth");
      }
    };
    window.addEventListener("load", onPageLoad);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      window.removeEventListener("load", onPageLoad);
    };
  }, [pathname]);

  return null;
}
