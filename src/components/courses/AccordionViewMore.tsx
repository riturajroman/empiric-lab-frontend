"use client";

import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";

const DEFAULT_VISIBLE = 7;

/**
 * Shows the first `limit` accordion items, with View more / View less when there are more.
 */
export function useExpandableItems<T>(items: T[], limit = DEFAULT_VISIBLE) {
  const [expanded, setExpanded] = useState(false);
  const needsToggle = items.length > limit;
  const visibleItems = useMemo(
    () => (needsToggle && !expanded ? items.slice(0, limit) : items),
    [expanded, items, limit, needsToggle],
  );

  return {
    visibleItems,
    expanded,
    needsToggle,
    remaining: Math.max(0, items.length - limit),
    toggle: () => setExpanded((prev) => !prev),
  };
}

export function AccordionViewMoreButton({
  expanded,
  remaining,
  onToggle,
}: {
  expanded: boolean;
  remaining: number;
  onToggle: () => void;
}) {
  return (
    <div className="mt-4 flex justify-center sm:mt-5">
      <button
        type="button"
        onClick={onToggle}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-primary-700/20 bg-primary-700/5 px-4 py-2 text-sm font-semibold text-primary-700 transition hover:border-primary-700/35 hover:bg-primary-700/10"
      >
        {expanded ? "View less" : `View more (${remaining})`}
        <ChevronDown
          className={`size-4 transition-transform duration-200 ${
            expanded ? "rotate-180" : ""
          }`}
          strokeWidth={2.4}
        />
      </button>
    </div>
  );
}
