"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ComponentProps, MouseEvent } from "react";
import { CONTACT_FORM_HREF, firstHashId, withContactFormHash } from "@/lib/contact-href";

/**
 * Resolve CMS/admin CTA hashes to the live course-page section id.
 * Batch schedule is always `id="batches"`; older content used `#upcoming-dates`
 * / `#enroll` for the same section.
 */
function resolveScrollTargetId(rawId: string): string {
  const id = firstHashId(rawId);
  if (!id) return "";
  if (id === "batches" || id === "upcoming-dates" || id === "enroll") {
    if (typeof document !== "undefined" && document.getElementById("batches")) {
      return "batches";
    }
  }
  return id;
}

function splitHref(href: string): { path: string; hash: string } {
  const i = href.indexOf("#");
  if (i === -1) return { path: href, hash: "" };
  const path = href.slice(0, i);
  const id = firstHashId(href);
  return { path, hash: id ? `#${id}` : "" };
}

function isSamePage(path: string, pathname: string) {
  if (!path || path === "") return true;
  const normalized = path.replace(/\/$/, "") || "/";
  const current = pathname.replace(/\/$/, "") || "/";
  return normalized === current;
}

function stickyTopOffset() {
  const header = document.querySelector("header");
  if (!(header instanceof HTMLElement)) return 0;
  const pos = window.getComputedStyle(header).position;
  if (pos !== "sticky" && pos !== "fixed") return 0;
  return header.getBoundingClientRect().height;
}

/** Update the fragment only — never rewrite Next.js history state. */
function setLocationHash(id: string) {
  const next = `${window.location.pathname}${window.location.search}#${id}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (current === next) return;
  window.history.replaceState(window.history.state, "", next);
}

/**
 * Smooth-scroll so the section sits flush below the sticky header.
 * Re-runs on every click (native hash navigation no-ops when the hash is
 * already set). Never appends a second `#id` onto the URL.
 */
export function scrollToHashId(hash: string, behavior: ScrollBehavior = "smooth") {
  const id = resolveScrollTargetId(hash);
  if (!id) return;
  const el = document.getElementById(id);
  if (!el) return;

  const headerOffset = stickyTopOffset();
  const nextTop = window.scrollY + el.getBoundingClientRect().top - headerOffset - 16;
  window.scrollTo({ top: Math.max(0, nextTop), behavior });
  
  // Defer location hash replacement so WebKit (Safari) doesn't interrupt the smooth scroll
  setTimeout(() => {
    setLocationHash(id);
  }, 400);
}

type HashScrollLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  href: string;
};

/**
 * Drop-in Link that smooth-scrolls for `#section` (and same-page `/path#section`)
 * hrefs and re-scrolls on every click. Cross-page hash links navigate normally;
 * `HashScrollOnLoad` finishes the scroll after the destination mounts.
 *
 * Same-page hashes whose target is missing fall through to `/contact-us#enquiry`
 * instead of silently doing nothing. `/contact-us` always opens the contact form.
 *
 * Plain paths (`/safe`, `/blog/...`) pass through as a normal Link — no hash.
 */
export default function HashScrollLink({ href, onClick, ...props }: HashScrollLinkProps) {
  const pathname = usePathname();
  const router = useRouter();
  const resolvedHref = typeof href === "string" ? withContactFormHash(href) : href;
  const { path, hash } = splitHref(typeof resolvedHref === "string" ? resolvedHref : "");

  function handleClick(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e);
    if (e.defaultPrevented || !hash) return;
    if (!isSamePage(path, pathname)) return;
    e.preventDefault();
    e.stopPropagation();
    const id = resolveScrollTargetId(hash);
    if (id && document.getElementById(id)) {
      scrollToHashId(hash);
      return;
    }
    if (!id || id === "enquiry" || id === "drop-query") {
      router.push(CONTACT_FORM_HREF);
    }
  }

  return <Link href={resolvedHref} scroll={!hash} onClick={handleClick} {...props} />;
}
