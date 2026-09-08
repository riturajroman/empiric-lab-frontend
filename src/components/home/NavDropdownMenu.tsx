"use client";

import Link from "next/link";
import { useState, useRef } from "react";
import { ChevronRight } from "lucide-react";
import type { NavDropdown } from "@/types/home";

export default function NavDropdownMenu({
  dropdown,
  isActive = false,
}: {
  dropdown: NavDropdown;
  isActive?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [activeSubmenu, setActiveSubmenu] = useState<string | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const subTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleEnter = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  };

  const handleLeave = () => {
    closeTimer.current = setTimeout(() => {
      setOpen(false);
      setActiveSubmenu(null);
    }, 150);
  };

  const handleSubEnter = (id: string) => {
    if (subTimer.current) clearTimeout(subTimer.current);
    setActiveSubmenu(id);
  };

  const handleSubLeave = () => {
    subTimer.current = setTimeout(() => {
      setActiveSubmenu(null);
    }, 150);
  };

  return (
    <div className="relative" onMouseEnter={handleEnter} onMouseLeave={handleLeave}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className={`flex cursor-pointer items-center gap-1.5 pb-1.5 font-medium transition hover:text-secondary-700 ${
          isActive ? "border-b-2 border-secondary-700 text-secondary-700" : "text-black"
        }`}
      >
        {dropdown.label}
        <svg
          width="12"
          height="7"
          viewBox="0 0 13 7"
          fill="none"
          className={`transition-transform duration-200 ${open ? "rotate-180 text-secondary-700" : ""}`}
        >
          <path d="M1 1L6.5 6L12 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div className="absolute left-0 top-full z-50 min-w-56 rounded-2xl border border-black/5 bg-white p-2.5 shadow-xl animate-in fade-in duration-150">
          <ul className="flex flex-col gap-0.5">
            {dropdown.items.map((item) => {
              const hasSubmenu = item.items && item.items.length > 0;
              const isSubOpen = activeSubmenu === item.id;

              if (hasSubmenu) {
                return (
                  <li
                    key={item.id}
                    className="relative"
                    onMouseEnter={() => handleSubEnter(item.id)}
                    onMouseLeave={handleSubLeave}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveSubmenu((prev) => (prev === item.id ? null : item.id))}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition ${
                        isSubOpen
                          ? "bg-secondary-700/10 text-secondary-700"
                          : "text-slate-800 hover:bg-secondary-700/10 hover:text-secondary-700"
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronRight className="size-4 text-slate-400" />
                    </button>

                    {isSubOpen && (
                      <div
                        className="absolute left-full top-0 ml-1.5 z-60 min-w-52 rounded-2xl border border-black/5 bg-white p-2.5 shadow-xl animate-in fade-in duration-150"
                        onMouseEnter={() => handleSubEnter(item.id)}
                        onMouseLeave={handleSubLeave}
                      >
                        <ul className="flex flex-col gap-0.5">
                          {item.items!.map((sub) => (
                            <li key={sub.id}>
                              <Link
                                href={sub.href}
                                onClick={() => {
                                  setOpen(false);
                                  setActiveSubmenu(null);
                                }}
                                className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-800 transition hover:bg-secondary-700/10 hover:text-secondary-700"
                              >
                                {sub.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </li>
                );
              }

              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-800 transition hover:bg-secondary-700/10 hover:text-secondary-700"
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
