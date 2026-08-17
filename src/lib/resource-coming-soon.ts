export type ResourceComingSoon = {
  enabled: boolean;
  heading: string;
  subtext: string;
  ctaLabel: string;
  ctaHref: string;
};

export const DEFAULT_RESOURCE_COMING_SOON: ResourceComingSoon = {
  enabled: false,
  heading: "Coming Soon",
  subtext: "This page is being updated. Please check back shortly.",
  ctaLabel: "",
  ctaHref: "",
};

function asObj(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

export function parseComingSoon(raw: unknown): ResourceComingSoon {
  const obj = asObj(raw);
  const heading = typeof obj.heading === "string" ? obj.heading.trim() : "";
  const subtext = typeof obj.subtext === "string" ? obj.subtext : DEFAULT_RESOURCE_COMING_SOON.subtext;
  return {
    enabled: obj.enabled === true,
    heading: heading || DEFAULT_RESOURCE_COMING_SOON.heading,
    subtext,
    ctaLabel: typeof obj.ctaLabel === "string" ? obj.ctaLabel : "",
    ctaHref: typeof obj.ctaHref === "string" ? obj.ctaHref : "",
  };
}

export function isUpcomingWebinarStart(startsAt: string | null | undefined): boolean {
  if (!startsAt) return true;
  const ts = Date.parse(startsAt);
  return Number.isFinite(ts) && ts > Date.now();
}
