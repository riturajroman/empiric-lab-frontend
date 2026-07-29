"use client";

import Image from "next/image";
import { getIconData, iconToSVG, replaceIDs } from "@iconify/utils";
import { icons as lucideIcons } from "@iconify-json/lucide";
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
  lightbulb: "lucide:lightbulb",
  network: "lucide:network",
  target: "lucide:target",
  sparkles: "lucide:sparkles",
  layers: "lucide:layers",
  badge: "lucide:badge-check",
  help: "lucide:circle-help",
  train: "lucide:train-front",
  calendar: "lucide:calendar",
  mic: "lucide:mic",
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
  strokeWidth?: number;
  fallback?: "users" | "shield" | "globe" | "user" | "building";
  imageSize?: number;
};

function InlineLucideIcon({ name, className }: { name: string; className?: string }) {
  const data = getIconData(lucideIcons, name);
  if (!data) return null;
  const svg = iconToSVG(data, { height: "1em", width: "1em" });
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      dangerouslySetInnerHTML={{ __html: replaceIDs(svg.body) }}
      {...svg.attributes}
    />
  );
}

function iconifySvgUrl(name: string): string {
  const [prefix, ...rest] = name.split(":");
  const icon = rest.join(":");
  return `https://api.iconify.design/${encodeURIComponent(prefix)}/${encodeURIComponent(icon)}.svg`;
}

/**
 * Renders CMS icons as:
 * 1) Image URL/path
 * 2) Offline Lucide (`lucide:*`) — sync SVG
 * 3) Other Iconify sets via mask + currentColor (works with text-amber-500 etc.)
 * 4) Legacy enum keys → Lucide React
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

  if (name?.startsWith("lucide:")) {
    const lucideName = name.slice("lucide:".length);
    const inline = <InlineLucideIcon name={lucideName} className={className} />;
    if (inline) return inline;
  }

  if (name?.includes(":")) {
    // Mask keeps size reserved and inherits Tailwind text-* color (no CDN flash of wrong icon).
    return (
      <span
        className={`inline-block shrink-0 bg-current ${className}`}
        style={{
          maskImage: `url(${iconifySvgUrl(name)})`,
          WebkitMaskImage: `url(${iconifySvgUrl(name)})`,
          maskSize: "contain",
          WebkitMaskSize: "contain",
          maskRepeat: "no-repeat",
          WebkitMaskRepeat: "no-repeat",
          maskPosition: "center",
          WebkitMaskPosition: "center",
        }}
        aria-hidden
      />
    );
  }

  if (!raw && !fallback) return null;

  const key = (raw || fallback || "users") as keyof typeof LEGACY_LUCIDE;
  const Lucide = LEGACY_LUCIDE[key] ?? Users;
  return <Lucide className={className} strokeWidth={strokeWidth} aria-hidden />;
}
