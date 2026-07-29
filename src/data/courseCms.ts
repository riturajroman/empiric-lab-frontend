/**
 * Server-side course CMS fetch — `Course.contentJson` via public course API.
 * Client/admin should import parse helpers from `courseCmsPayload.ts`.
 */
import { cache } from "react";
import { getBackendJson, str } from "@/lib/backend-content";
import {
  getStaticCourseCmsBundle,
  parseCourseCmsPayload,
  type CourseCmsPayload,
} from "@/data/courseCmsPayload";
import { getCourseIdentity, resolveCourseSlug } from "@/data/courseIdentity";

export type { CourseCmsPayload } from "@/data/courseCmsPayload";
export {
  emptyCourseCmsPayload,
  getStaticCourseCmsBundle,
  parseCourseCmsPayload,
} from "@/data/courseCmsPayload";

type PublicCourseRow = {
  slug: string;
  title: string;
  shortDescription?: string | null;
  trainingDuration?: string | null;
  price?: number | string | null;
  originalPrice?: number | string | null;
  contentJson?: unknown;
  faqs?: { id: string; question: string; answer: string; order: number }[];
  category?: { slug: string };
  seo?: { description?: string | null; title?: string | null } | null;
};

async function loadCourseCmsBundle(slug: string): Promise<CourseCmsPayload | null> {
  const canonical = resolveCourseSlug(slug);
  const identity = getCourseIdentity(canonical);
  const staticBundle = getStaticCourseCmsBundle(canonical);

  if (!identity) return staticBundle;

  const row = await getBackendJson<PublicCourseRow>(`/courses/${identity.category}/${identity.slug}`);
  if (!row?.contentJson) return staticBundle;

  const parsed = parseCourseCmsPayload(row.contentJson, canonical);
  const faqsFromDb =
    Array.isArray(row.faqs) && row.faqs.length > 0
      ? row.faqs
          .slice()
          .sort((a, b) => a.order - b.order)
          .map((f) => ({ id: f.id, question: f.question, answer: f.answer }))
      : parsed.page.faqs;

  const priceFromRow =
    row.price != null && row.price !== "" ? Number(row.price) : parsed.offer.price;
  const originalFromRow =
    row.originalPrice != null && row.originalPrice !== ""
      ? Number(row.originalPrice)
      : parsed.offer.originalPrice;

  // Always keep static page copy as base (via parse). Only overlay listing scalars
  // that belong on the Course row — do NOT replace hero `duration` with listing
  // `trainingDuration` ("2 Days" vs "2 Days Training").
  return {
    page: {
      ...parsed.page,
      slug: identity.slug,
      title: str(row.title, parsed.page.title || identity.title),
      shortTitle: str(parsed.page.shortTitle, parsed.page.title || identity.title),
      faqs: faqsFromDb,
    },
    offer: {
      ...parsed.offer,
      price: Number.isFinite(priceFromRow) ? priceFromRow : parsed.offer.price,
      originalPrice: Number.isFinite(originalFromRow) ? originalFromRow : parsed.offer.originalPrice,
    },
    hero: parsed.hero,
    certificateImage: parsed.certificateImage,
    certificateImageAlt: parsed.certificateImageAlt,
    certificateCtaLabel: parsed.certificateCtaLabel,
    certificateShareTitle: parsed.certificateShareTitle,
    certificateShareMessage: parsed.certificateShareMessage,
    seoDescription: str(row.seo?.description, parsed.seoDescription || identity.seoDescription),
  };
}

/** Per-request memoized course CMS bundle (page + offer + certificate). */
export const getCourseCmsBundle = cache(loadCourseCmsBundle);
