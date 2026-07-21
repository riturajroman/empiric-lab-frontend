"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavDropdown, NavLink } from "@/types/home";
import NavDropdownMenu from "./NavDropdownMenu";

type HeaderNavProps = {
  navLinks: NavLink[];
  coursesDropdown?: NavDropdown;
  resourcesDropdown?: NavDropdown;
};

const ACTIVE = "border-b-2 border-secondary-700 pb-1.5 font-medium text-secondary-700";
const IDLE = "pb-1.5 font-medium text-black transition hover:text-secondary-700";

export default function HeaderNav({
  navLinks,
  coursesDropdown,
  resourcesDropdown,
}: HeaderNavProps) {
  const pathname = usePathname();

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const home = navLinks.find((l) => l.id === "home");
  const midLinks = navLinks.filter(
    (l) => l.id === "corporate-training" || l.id === "consulting",
  );
  const endLinks = navLinks.filter(
    (l) => l.id !== "home" && l.id !== "corporate-training" && l.id !== "consulting",
  );

  return (
    <div className="hidden items-center gap-6 lg:flex">
      {home && (
        <Link href={home.href} className={isActive(home.href) ? ACTIVE : IDLE}>
          {home.label}
        </Link>
      )}

      {coursesDropdown && <NavDropdownMenu dropdown={coursesDropdown} />}

      {midLinks.map((link) => (
        <Link
          key={link.id}
          href={link.href}
          className={isActive(link.href) ? ACTIVE : IDLE}
        >
          {link.label}
        </Link>
      ))}

      {resourcesDropdown && <NavDropdownMenu dropdown={resourcesDropdown} />}

      {endLinks.map((link) => (
        <Link
          key={link.id}
          href={link.href}
          className={isActive(link.href) ? ACTIVE : IDLE}
        >
          {link.label}
        </Link>
      ))}
    </div>
  );
}
