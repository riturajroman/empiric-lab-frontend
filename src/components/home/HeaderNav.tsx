"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/types/home";
import NavDropdownMenu from "./NavDropdownMenu";

type HeaderNavProps = {
  navItems: NavItem[];
};

const ACTIVE = "border-b-2 border-secondary-700 pb-1.5 font-medium text-secondary-700";
const IDLE = "pb-1.5 font-medium text-black transition hover:text-secondary-700";

export default function HeaderNav({ navItems }: HeaderNavProps) {
  const pathname = usePathname();

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function isDropdownActive(items: { href: string; items?: { href: string }[] }[]) {
    return items.some(
      (item) =>
        (item.href !== "#" && isActive(item.href)) ||
        item.items?.some((sub) => isActive(sub.href)),
    );
  }

  return (
    <div className="hidden items-center gap-4 lg:flex xl:gap-6 text-sm xl:text-base">
      {navItems.map((item) => {
        if (item.type === "link") {
          return (
            <Link
              key={item.id}
              href={item.href}
              onClick={() => {
                if (item.href === "/" && pathname === "/" && typeof window !== "undefined") {
                  window.scrollTo({ top: 0, behavior: "smooth" });
                  if (window.location.hash) {
                    window.history.replaceState(null, "", "/");
                  }
                }
              }}
              className={`${isActive(item.href) ? ACTIVE : IDLE} ${
                item.id === "home" ? "min-[1024px]:max-[1120px]:hidden" : ""
              }`}
            >
              {item.label}
            </Link>
          );
        }

        return (
          <NavDropdownMenu
            key={item.id}
            dropdown={item}
            isActive={isDropdownActive(item.items)}
          />
        );
      })}
    </div>
  );
}
