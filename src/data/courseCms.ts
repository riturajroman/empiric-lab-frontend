/**
 * Server-side course CMS fetch — `Course.contentJson` via public course API.
 * Client/admin should import parse helpers from `courseCmsPayload.ts`.
 */
import { cache } from "react";
import { getBackendJson, str } from "@/lib/backend-content";
import {
  emptyCourseCmsPayload,
  getStaticCourseCmsBundle,
  parseCourseCmsPayload,
  type CourseCmsPayload,
} from "@/data/courseCmsPayload";
import { getCourseIdentity, resolveCourseSlug } from "@/data/courseIdentity";
import type { PublicSeoMeta } from "@/lib/seo";

export type { CourseCmsPayload } from "@/data/courseCmsPayload";
export {
  emptyCourseCmsPayload,
  getStaticCourseCmsBundle,
  parseCourseCmsPayload,
} from "@/data/courseCmsPayload";

export type CourseCmsBundle = CourseCmsPayload & {
  seo?: PublicSeoMeta | null;
  courseId?: string;
  brochurePdfs?: { id: string; url: string; label: string }[];
  curriculumPdfs?: { id: string; url: string; label: string }[];
};

type PublicCourseRow = {
  id?: string;
  slug: string;
  title: string;
  shortDescription?: string | null;
  trainingDuration?: string | null;
  price?: number | string | null;
  originalPrice?: number | string | null;
  contentJson?: unknown;
  faqs?: { id: string; question: string; answer: string; order: number }[];
  category?: { slug: string };
  seo?: PublicSeoMeta | null;
  certificateAsset?: { url?: string | null; alt?: string | null } | null;
  brochurePdfs?: { id: string; url: string; label: string }[];
  curriculumPdfs?: { id: string; url: string; label: string }[];
};

function overlayRowOnBundle(row: PublicCourseRow, base: CourseCmsPayload): CourseCmsBundle {
  const faqsFromDb =
    Array.isArray(row.faqs) && row.faqs.length > 0
      ? row.faqs
          .slice()
          .sort((a, b) => a.order - b.order)
          .map((f) => ({ id: f.id, question: f.question, answer: f.answer }))
      : base.page.faqs;

  const priceFromRow =
    row.price != null && row.price !== "" ? Number(row.price) : base.offer.price;
  const originalFromRow =
    row.originalPrice != null && row.originalPrice !== ""
      ? Number(row.originalPrice)
      : base.offer.originalPrice;

  const certUrl = row.certificateAsset?.url?.trim();
  const certAlt = row.certificateAsset?.alt?.trim();

  return {
    page: {
      ...base.page,
      slug: row.slug,
      title: str(row.title, base.page.title),
      shortTitle: str(base.page.shortTitle, str(row.title, base.page.title)),
      faqs: faqsFromDb,
    },
    offer: {
      ...base.offer,
      price: Number.isFinite(priceFromRow) ? priceFromRow : base.offer.price,
      originalPrice: Number.isFinite(originalFromRow) ? originalFromRow : base.offer.originalPrice,
    },
    hero: base.hero,
    listingCard: base.listingCard,
    certificateImage: certUrl || base.certificateImage,
    certificateImageAlt: certAlt || base.certificateImageAlt,
    certificateCtaLabel: base.certificateCtaLabel,
    certificateShareTitle: base.certificateShareTitle || str(row.title, base.page.title),
    certificateShareMessage: base.certificateShareMessage,
    seoDescription: str(row.seo?.description, base.seoDescription),
    seo: row.seo ?? null,
    courseId: typeof row.id === "string" ? row.id : undefined,
    brochurePdfs: Array.isArray(row.brochurePdfs) ? row.brochurePdfs : [],
    curriculumPdfs: Array.isArray(row.curriculumPdfs) ? row.curriculumPdfs : [],
  };
}

/**
 * Load course CMS for `/{category}/{slug}`.
 * Prefers backend `contentJson`; static files are only a fallback when present
 * (agile has no static copy — backend is required).
 */
async function loadCourseCmsBundle(
  category: string,
  slug: string,
): Promise<CourseCmsBundle | null> {
  const canonical = resolveCourseSlug(slug);
  const identity = getCourseIdentity(canonical);
  const staticBundle =
    identity && identity.category === category ? getStaticCourseCmsBundle(canonical) : null;

  const row = await getBackendJson<PublicCourseRow>(`/courses/${category}/${canonical}`);

  if (row?.contentJson) {
    const categorySlug = (row.category?.slug || category) as
      | "safe"
      | "pmi"
      | "kanban"
      | "agile"
      | "scrum";
    const parsed = parseCourseCmsPayload(row.contentJson, canonical, {
      // Prefer empty shell when no static exists (backend-only courses like agile).
      fallback: staticBundle ?? emptyCourseCmsPayload(canonical, categorySlug),
    });
    return overlayRowOnBundle(row, parsed);
  }

  if (row) {
    const categorySlug = (row.category?.slug || category) as
      | "safe"
      | "pmi"
      | "kanban"
      | "agile"
      | "scrum";
    const base = staticBundle ?? emptyCourseCmsPayload(canonical, categorySlug);
    return overlayRowOnBundle(row, base);
  }

  return staticBundle ? { ...staticBundle, seo: null } : null;
}

/** Per-request memoized course CMS bundle (page + offer + certificate). */
export const getCourseCmsBundle = cache(loadCourseCmsBundle);
