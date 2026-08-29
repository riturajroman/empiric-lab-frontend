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
  redirectTo?: string | null;
  categorySlug?: string;
  seo?: PublicSeoMeta | null;
  courseId?: string;
  trainingDuration?: string | null;
  brochurePdfs?: { id: string; url: string; label: string }[];
  curriculumPdfs?: { id: string; url: string; label: string }[];
};

type PublicCourseRow = {
  id?: string;
  slug: string;
  title: string;
  redirectTo?: string | null;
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
  // `contentJson.page.faqs` (edited via the admin FAQs tab) is the source of truth.
  // `row.faqs` is a legacy relational table (`CourseFaq`) only ever populated once at
  // seed time — nothing in the current admin UI writes to it, so preferring it here
  // silently shadowed every FAQ edit made after seeding. Don't use it.
  const faqsFromDb = base.page.faqs;

  const priceFromRow =
    row.price !== undefined
      ? (row.price != null && row.price !== "" && Number(row.price) > 0 ? Number(row.price) : null)
      : base.offer.price;
  const originalFromRow =
    row.originalPrice !== undefined
      ? (row.originalPrice != null && row.originalPrice !== "" && Number(row.originalPrice) > 0 ? Number(row.originalPrice) : null)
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
      price: priceFromRow !== undefined ? priceFromRow : base.offer.price,
      originalPrice: originalFromRow !== undefined ? originalFromRow : base.offer.originalPrice,
    },
    hero: base.hero,
    listingCard: base.listingCard,
    certificateImage: certUrl || base.certificateImage,
    certificateImageAlt: certAlt || base.certificateImageAlt,
    certificateCtaLabel: base.certificateCtaLabel,
    certificateLinkedinUrl: base.certificateLinkedinUrl,
    certificateShareTitle: base.certificateShareTitle || str(row.title, base.page.title),
    certificateShareMessage: base.certificateShareMessage,
    seoDescription: str(row.seo?.description, base.seoDescription),
    seo: row.seo ?? null,
    courseId: typeof row.id === "string" ? row.id : undefined,
    trainingDuration: row.trainingDuration,
    brochurePdfs: Array.isArray(row.brochurePdfs) ? row.brochurePdfs : [],
    curriculumPdfs: Array.isArray(row.curriculumPdfs) ? row.curriculumPdfs : [],
    redirectTo: row.redirectTo ?? null,
    categorySlug: row.category?.slug,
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

  let row = await getBackendJson<PublicCourseRow>(`/courses/${category}/${slug}`);
  if (!row && slug !== canonical) {
    row = await getBackendJson<PublicCourseRow>(`/courses/${category}/${canonical}`);
  }

  if (row?.redirectTo) {
    return {
      ...(staticBundle ?? emptyCourseCmsPayload(canonical, category)),
      redirectTo: row.redirectTo,
      categorySlug: row.category?.slug || category,
      courseId: typeof row.id === "string" ? row.id : undefined,
    };
  }

  if (row?.contentJson) {
    const categorySlug = row.category?.slug || category;
    const effectiveSlug = row.slug || canonical;
    const parsed = parseCourseCmsPayload(row.contentJson, effectiveSlug, {
      // Prefer empty shell when no static exists (CMS-only courses).
      fallback: staticBundle ?? emptyCourseCmsPayload(effectiveSlug, categorySlug),
    });
    return {
      ...overlayRowOnBundle(row, parsed),
      categorySlug,
      redirectTo: row.redirectTo ?? null,
    };
  }

  if (row) {
    const categorySlug = row.category?.slug || category;
    const effectiveSlug = row.slug || canonical;
    const base = staticBundle ?? emptyCourseCmsPayload(effectiveSlug, categorySlug);
    return {
      ...overlayRowOnBundle(row, base),
      categorySlug,
      redirectTo: row.redirectTo ?? null,
    };
  }

  return staticBundle ? { ...staticBundle, seo: null } : null;
}

/** Per-request memoized course CMS bundle (page + offer + certificate). */
export const getCourseCmsBundle = cache(loadCourseCmsBundle);
