"use client";

import Image from "next/image";
import { Icon } from "@iconify/react";
import { Building2, FileCheck2, Globe, User, Users } from "lucide-react";

/** Old category/lead enum keys → Iconify names (seed + existing CMS rows). */
const LEGACY_ICONIFY: Record<string, string> = {
  user: "lucide:user",
  users: "lucide:users",
  building: "lucide:building-2",
  globe: "lucide:globe",
  shield: "lucide:shield-check",
  clock: "lucide:clock",
  monitor: "lucide:monitor",
  book: "lucide:book-open",
  star: "lucide:star",
  award: "lucide:award",
  check: "lucide:check",
  headset: "lucide:headset",
  box: "lucide:box",
  compass: "lucide:compass",
  headphones: "lucide:headphones",
  guide: "lucide:compass",
  swap: "lucide:arrow-left-right",
  // Course body legacy keys (objectives / practice test)
  lightbulb: "lucide:lightbulb",
  network: "lucide:network",
  target: "lucide:target",
  sparkles: "lucide:sparkles",
  layers: "lucide:layers",
  badge: "lucide:badge-check",
  help: "lucide:circle-help",
  train: "lucide:train-front",
  calendar: "lucide:calendar",
};

const LEGACY_LUCIDE = {
  user: User,
  users: Users,
  building: Building2,
  globe: Globe,
  shield: FileCheck2,
} as const;

/** Uploaded / static asset path — not an Iconify name. */
export function isImageIconSrc(icon: string | null | undefined): boolean {
  if (!icon?.trim()) return false;
  const raw = icon.trim();
  return (
    raw.startsWith("/") ||
    raw.startsWith("http://") ||
    raw.startsWith("https://") ||
    raw.startsWith("data:") ||
    raw.startsWith("blob:")
  );
}

/** Prefer Iconify when `icon` looks like `prefix:name`; keep Lucide for legacy keys. */
export function resolveIconifyName(icon: string | null | undefined): string | null {
  if (!icon?.trim()) return null;
  const raw = icon.trim();
  if (isImageIconSrc(raw)) return null;
  if (raw.includes(":")) return raw;
  return LEGACY_ICONIFY[raw] ?? null;
}

type CmsIconProps = {
  icon: string | null | undefined;
  className?: string;
  /** Lucide stroke only — ignored for Iconify / images */
  strokeWidth?: number;
  /** Fallback when icon is empty (lead cards by id) */
  fallback?: "users" | "shield" | "globe" | "user" | "building";
  /** Width/height hints for next/image when icon is a URL */
  imageSize?: number;
};

/**
 * Renders CMS icons as:
 * 1) Image URL/path (legacy home uploads / public SVGs)
 * 2) Iconify `prefix:name`
 * 3) Legacy enum keys → Lucide
 */
export default function CmsIcon({
  icon,
  className = "size-5",
  strokeWidth = 2,
  fallback,
  imageSize = 40,
}: CmsIconProps) {
  const raw = icon?.trim() || "";

  if (isImageIconSrc(raw)) {
    // Size via wrapper (`size-*` / `w-*`) — Image itself stays ratio-safe so Next
    // doesn't warn about CSS overriding width/height props.
    return (
      <span className={`relative inline-block shrink-0 overflow-hidden ${className}`}>
        <Image
          src={raw}
          alt=""
          fill
          sizes={`${imageSize}px`}
          className="object-contain"
          unoptimized={raw.endsWith(".svg") || raw.startsWith("data:")}
        />
      </span>
    );
  }

  const name = resolveIconifyName(raw) ?? (fallback ? LEGACY_ICONIFY[fallback] : null);

  if (name) {
    return <Icon icon={name} className={className} aria-hidden />;
  }

  if (!raw && !fallback) return null;

  const key = (raw || fallback || "users") as keyof typeof LEGACY_LUCIDE;
  const Lucide = LEGACY_LUCIDE[key] ?? Users;
  return <Lucide className={className} strokeWidth={strokeWidth} aria-hidden />;
}
