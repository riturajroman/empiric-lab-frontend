import type { Metadata } from "next";

/** Public / admin SEO shape used across home, category, and course pages. */
export type PublicSeoMeta = {
  title?: string | null;
  description?: string | null;
  keywordsJson?: unknown;
  canonicalUrl?: string | null;
  robotsIndex?: boolean | null;
  robotsFollow?: boolean | null;
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogImageId?: string | null;
  ogImageUrl?: string | null;
  ogType?: string | null;
  twitterCard?: string | null;
  twitterTitle?: string | null;
  twitterDescription?: string | null;
  twitterImageId?: string | null;
  twitterImageUrl?: string | null;
  structuredDataType?: string | null;
  structuredDataJson?: Record<string, unknown> | null;
};

export type SeoFallbacks = {
  title: string;
  description: string;
  canonicalPath: string;
  ogType?: string;
  imageUrl?: string | null;
  keywords?: string[];
};

function trim(value: string | null | undefined): string {
  return typeof value === "string" ? value.trim() : "";
}

/** Normalize `keywordsJson` (array, comma string, or JSON string) into a clean list. */
export function parseSeoKeywords(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw
      .map((k) => (typeof k === "string" ? k.trim() : ""))
      .filter(Boolean);
  }
  if (typeof raw === "string" && raw.trim()) {
    const text = raw.trim();
    try {
      const parsed = JSON.parse(text) as unknown;
      if (Array.isArray(parsed)) return parseSeoKeywords(parsed);
    } catch {
      // comma / newline separated
    }
    return text
      .split(/[,|\n]/)
      .map((k) => k.trim())
      .filter(Boolean);
  }
  return [];
}

export function keywordsToText(raw: unknown): string {
  return parseSeoKeywords(raw).join(", ");
}

function absoluteOrPath(url: string, siteUrl: string): string {
  if (!url) return siteUrl;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  const base = siteUrl.replace(/\/$/, "");
  return url.startsWith("/") ? `${base}${url}` : `${base}/${url}`;
}

/**
 * Map SeoMeta (+ page fallbacks) → Next.js `Metadata`.
 * Prefer CMS SEO fields; fill gaps from page content.
 */
export function seoToMetadata(seo: PublicSeoMeta | null | undefined, fallbacks: SeoFallbacks): Metadata {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://empiriclab.in").replace(/\/$/, "");
  const title = trim(seo?.title) || fallbacks.title;
  const description = trim(seo?.description) || fallbacks.description;
  const canonicalRaw = trim(seo?.canonicalUrl) || fallbacks.canonicalPath;
  const canonical = absoluteOrPath(canonicalRaw, siteUrl);
  const ogTitle = trim(seo?.ogTitle) || title;
  const ogDescription = trim(seo?.ogDescription) || description;
  const ogType = (trim(seo?.ogType) || fallbacks.ogType || "website") as "website";
  const imageUrl = trim(seo?.ogImageUrl) || trim(fallbacks.imageUrl) || "";
  const twitterTitle = trim(seo?.twitterTitle) || ogTitle;
  const twitterDescription = trim(seo?.twitterDescription) || ogDescription;
  const twitterImage = trim(seo?.twitterImageUrl) || imageUrl;
  const twitterCard = (trim(seo?.twitterCard) || "summary_large_image") as
    | "summary_large_image"
    | "summary";
  const keywords = parseSeoKeywords(seo?.keywordsJson);
  const fallbackKeywords = fallbacks.keywords?.filter(Boolean) ?? [];
  const allKeywords = keywords.length > 0 ? keywords : fallbackKeywords;

  const robots =
    seo?.robotsIndex === false || seo?.robotsFollow === false
      ? {
          index: seo?.robotsIndex !== false,
          follow: seo?.robotsFollow !== false,
        }
      : undefined;

  return {
    title,
    description,
    ...(allKeywords.length > 0 ? { keywords: allKeywords } : {}),
    alternates: { canonical: canonicalRaw.startsWith("http") ? canonical : canonicalRaw || fallbacks.canonicalPath },
    robots,
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url: canonical,
      type: ogType,
      ...(imageUrl ? { images: [{ url: imageUrl }] } : {}),
    },
    twitter: {
      card: twitterCard,
      title: twitterTitle,
      description: twitterDescription,
      ...(twitterImage ? { images: [twitterImage] } : {}),
    },
  };
}

/** Emit custom JSON-LD from admin when present (and valid object). */
export function seoStructuredData(
  seo: PublicSeoMeta | null | undefined,
): Record<string, unknown> | null {
  const raw = seo?.structuredDataJson;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const data = { ...raw } as Record<string, unknown>;
  if (!data["@context"]) data["@context"] = "https://schema.org";
  if (!data["@type"] && seo?.structuredDataType) {
    const map: Record<string, string> = {
      ORGANIZATION: "Organization",
      COURSE: "Course",
      ARTICLE: "Article",
      FAQ_PAGE: "FAQPage",
      BREADCRUMB_LIST: "BreadcrumbList",
      EVENT: "Event",
      LOCAL_BUSINESS: "LocalBusiness",
    };
    data["@type"] = map[seo.structuredDataType] || seo.structuredDataType;
  }
  return data;
}
