"use client";

import Link from "next/link";
import { useState } from "react";
import type { NavDropdown, NavLink } from "@/types/home";

type MobileNavProps = {
  navLinks: NavLink[];
  navDropdowns: NavDropdown[];
};

export default function MobileNav({ navLinks, navDropdowns }: MobileNavProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label="Toggle navigation menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex h-10 w-10 flex-col items-center justify-center gap-1.5"
      >
        <span className={`h-0.5 w-6 bg-black transition-transform ${open ? "translate-y-2 rotate-45" : ""}`} />
        <span className={`h-0.5 w-6 bg-black transition-opacity ${open ? "opacity-0" : ""}`} />
        <span className={`h-0.5 w-6 bg-black transition-transform ${open ? "-translate-y-2 -rotate-45" : ""}`} />
      </button>

      {open && (
        <div className="absolute left-0 top-full flex max-h-[calc(100vh-93px)] w-full flex-col gap-4 overflow-y-auto border-t border-black/10 bg-white px-5 py-6 shadow-lg">
          {navLinks.map((link) => (
            <Link
              key={link.id}
              href={link.href}
              onClick={() => setOpen(false)}
              className="font-medium text-black hover:text-secondary-700"
            >
              {link.label}
            </Link>
          ))}

          {navDropdowns.map((dropdown) => (
            <div key={dropdown.id} className="flex flex-col gap-2">
              <span className="font-heading text-sm font-bold uppercase tracking-wide text-slate-500">
                {dropdown.label}
              </span>
              <div className="flex flex-col gap-2 pl-2">
                {dropdown.items.map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="text-sm font-medium text-black hover:text-secondary-700"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}

          <Link
            href="/contact-us"
            onClick={() => setOpen(false)}
            className="mt-2 inline-flex items-center justify-center rounded-[33px] bg-secondary-700 px-10 py-3 font-heading text-lg font-bold text-white"
          >
            Contact
          </Link>
        </div>
      )}
    </div>
  );
}
