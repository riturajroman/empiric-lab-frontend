"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";

/**
 * Checks whether the event target is an interactive form element,
 * editable container, or payment widget where selection, copying,
 * cutting, pasting, and context menus MUST remain enabled.
 */
function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!target || !(target instanceof HTMLElement)) return false;

  const tagName = target.tagName.toLowerCase();
  if (
    tagName === "input" ||
    tagName === "textarea" ||
    tagName === "select" ||
    tagName === "option" ||
    tagName === "button"
  ) {
    return true;
  }

  if (target.isContentEditable || target.getAttribute("contenteditable") === "true") {
    return true;
  }

  // Ensure elements inside form controls or payment frames are unrestricted
  if (
    target.closest("input") ||
    target.closest("textarea") ||
    target.closest("select") ||
    target.closest("[contenteditable='true']") ||
    target.closest(".allow-select") ||
    target.closest(".allow-copy") ||
    target.closest("iframe") ||
    target.closest("#razorpay-checkout-frame") ||
    target.closest("[class*='razorpay']")
  ) {
    return true;
  }

  return false;
}

/**
 * Sitewide content copy protection provider.
 * Protects public pages from text copying, selection, dragging, and context menu theft.
 * Completely exempts /admin/* and /user-dashboard/* so logged-in admins and users
 * have standard, unrestricted browser capabilities.
 */
export function ContentProtectionProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  // /admin/* and /user-dashboard/* are completely exempt
  const isExempt = Boolean(
    pathname && (pathname.startsWith("/admin") || pathname.startsWith("/user-dashboard"))
  );

  useEffect(() => {
    if (isExempt) {
      document.body.classList.remove("protected-content");
      return;
    }

    document.body.classList.add("protected-content");

    // 1. Prevent copying non-interactive text
    const handleCopy = (e: ClipboardEvent) => {
      if (isInteractiveTarget(e.target)) return;
      e.preventDefault();
    };

    // 2. Prevent cutting non-interactive text
    const handleCut = (e: ClipboardEvent) => {
      if (isInteractiveTarget(e.target)) return;
      e.preventDefault();
    };

    // 3. Prevent right-click context menu on protected text & images (silent, no alerts)
    const handleContextMenu = (e: MouseEvent) => {
      if (isInteractiveTarget(e.target)) return;
      e.preventDefault();
    };

    // 4. Prevent keyboard shortcuts: Ctrl/Cmd + C, Ctrl/Cmd + A, Ctrl/Cmd + X, Ctrl/Cmd + S
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isInteractiveTarget(e.target)) return;

      const isMac = typeof navigator !== "undefined" && /Mac|iPod|iPhone|iPad/.test(navigator.platform);
      const modifier = isMac ? e.metaKey : e.ctrlKey;

      if (modifier) {
        const key = e.key.toLowerCase();
        // Block Copy, Select All, Cut, Save on general document content
        // Notice: 'v' (Paste) is NEVER intercepted so pasting works everywhere
        if (key === "c" || key === "a" || key === "x" || key === "s") {
          e.preventDefault();
        }
      }
    };

    // 5. Prevent dragging text and images
    const handleDragStart = (e: DragEvent) => {
      if (isInteractiveTarget(e.target)) return;
      e.preventDefault();
    };

    document.addEventListener("copy", handleCopy);
    document.addEventListener("cut", handleCut);
    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("dragstart", handleDragStart);

    return () => {
      document.body.classList.remove("protected-content");
      document.removeEventListener("copy", handleCopy);
      document.removeEventListener("cut", handleCut);
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("dragstart", handleDragStart);
    };
  }, [isExempt]);

  return <>{children}</>;
}
