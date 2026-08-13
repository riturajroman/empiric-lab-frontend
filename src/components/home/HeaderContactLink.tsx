"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps, MouseEvent } from "react";

type HeaderContactLinkProps = Omit<ComponentProps<typeof Link>, "href">;

/**
 * Header / mobile-nav Contact — always the top of `/contact-us`, never `#enquiry`.
 */
export default function HeaderContactLink({ onClick, ...props }: HeaderContactLinkProps) {
  const pathname = usePathname();

  function handleClick(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e);
    if (e.defaultPrevented) return;
    if (pathname.replace(/\/$/, "") !== "/contact-us") return;
    e.preventDefault();
    window.history.replaceState(window.history.state, "", "/contact-us");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return <Link href="/contact-us" scroll onClick={handleClick} {...props} />;
}
