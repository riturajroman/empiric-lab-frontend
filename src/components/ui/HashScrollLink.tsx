"use client";

import Link from "next/link";
import type { ComponentProps, MouseEvent } from "react";

/**
 * Resolve CMS/admin CTA hashes to the live course-page section id.
 * Batch schedule is always `id="batches"`; older content used `#upcoming-dates`
 * / `#enroll` for the same section.
 */
function resolveScrollTargetId(rawId: string): string {
  const id = rawId.replace(/^#/, "").trim();
  if (!id) return "";
  if (id === "batches" || id === "upcoming-dates" || id === "enroll") {
    if (typeof document !== "undefined" && document.getElementById("batches")) {
      return "batches";
    }
  }
  return id;
}

/**
 * Smooth-scroll to an in-page id. Works on every click (unlike native hash
 * navigation, which no-ops when the hash is already set).
 */
export function scrollToHashId(hash: string, behavior: ScrollBehavior = "smooth") {
  const id = resolveScrollTargetId(hash);
  if (!id) return;
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior, block: "start" });
  // Keep URL in sync without relying on hashchange for scrolling.
  if (typeof window !== "undefined" && window.location.hash !== `#${id}`) {
    window.history.replaceState(null, "", `#${id}`);
  }
}

type HashScrollLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  href: string;
};

/**
 * Drop-in Link that smooth-scrolls for `#section` hrefs and re-scrolls on
 * every click. Non-hash hrefs behave like a normal Next.js Link.
 */
export default function HashScrollLink({ href, onClick, ...props }: HashScrollLinkProps) {
  const isHash = typeof href === "string" && href.startsWith("#");

  function handleClick(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e);
    if (e.defaultPrevented || !isHash) return;
    e.preventDefault();
    scrollToHashId(href);
  }

  return <Link href={href} onClick={handleClick} {...props} />;
}
