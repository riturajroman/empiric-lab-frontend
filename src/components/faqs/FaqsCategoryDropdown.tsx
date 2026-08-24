"use client";

import { useEffect, useRef, useState } from "react";
import {
  Award,
  BookOpen,
  Building2,
  Calendar,
  Check,
  ChevronDown,
  CreditCard,
  HelpCircle,
  ShieldCheck,
} from "lucide-react";
import type { FaqCategory } from "@/data/faqsPageData";

interface FaqsCategoryDropdownProps {
  categories: FaqCategory[];
  activeCategoryId: string;
  onSelectCategory: (categoryId: string) => void;
  categoryCounts: Record<string, number>;
}

function getCategoryIcon(iconName: string) {
  const iconClass = "size-4 shrink-0 text-slate-500";

  switch (iconName) {
    case "lucide:book-open":
      return <BookOpen className={iconClass} strokeWidth={2.2} />;
    case "lucide:award":
      return <Award className={iconClass} strokeWidth={2.2} />;
    case "lucide:calendar":
      return <Calendar className={iconClass} strokeWidth={2.2} />;
    case "lucide:credit-card":
      return <CreditCard className={iconClass} strokeWidth={2.2} />;
    case "lucide:building-2":
      return <Building2 className={iconClass} strokeWidth={2.2} />;
    case "lucide:shield-check":
      return <ShieldCheck className={iconClass} strokeWidth={2.2} />;
    default:
      return <HelpCircle className={iconClass} strokeWidth={2.2} />;
  }
}

export default function FaqsCategoryDropdown({
  categories,
  activeCategoryId,
  onSelectCategory,
  categoryCounts,
}: FaqsCategoryDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const activeCategory =
    categories.find((c) => c.id === activeCategoryId) ?? categories[0];
  const activeCount = categoryCounts[activeCategoryId] ?? 0;

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div className="relative w-full sm:w-72" ref={dropdownRef}>
      {/* Dropdown Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-white px-4 py-3 text-left shadow-2xs transition hover:border-primary-700/40 hover:bg-slate-50/50 focus:border-primary-700 focus:ring-3 focus:ring-primary-700/10 focus:outline-none"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          {activeCategory && getCategoryIcon(activeCategory.iconName)}
          <span className="truncate text-sm font-bold text-[#0B1B33]">
            {activeCategory?.name ?? "Select Category"}
          </span>
          <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-600">
            {activeCount}
          </span>
        </div>

        <ChevronDown
          className={`size-4.5 shrink-0 text-slate-400 transition-transform duration-200 ${
            isOpen ? "rotate-180 text-primary-700" : ""
          }`}
          strokeWidth={2.2}
        />
      </button>

      {/* Floating Menu */}
      {isOpen && (
        <div
          role="listbox"
          aria-label="Filter FAQs by category"
          className="absolute z-30 mt-2 max-h-80 w-full overflow-y-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-[0_12px_36px_rgba(15,23,42,0.12)] focus:outline-none"
        >
          {categories.map((cat) => {
            const isSelected = activeCategoryId === cat.id;
            const count = categoryCounts[cat.id] ?? 0;

            return (
              <button
                key={cat.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onSelectCategory(cat.id);
                  setIsOpen(false);
                }}
                className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                  isSelected
                    ? "bg-[#0B1B33] font-bold text-white shadow-2xs"
                    : "text-slate-700 hover:bg-slate-100/80 hover:text-slate-900"
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className={isSelected ? "text-secondary-300" : ""}>
                    {getCategoryIcon(cat.iconName)}
                  </div>
                  <span className="truncate">{cat.name}</span>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      isSelected
                        ? "bg-white/20 text-white"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {count}
                  </span>
                  {isSelected && <Check className="size-4 text-secondary-400" strokeWidth={2.5} />}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
