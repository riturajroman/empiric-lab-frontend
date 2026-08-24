/**
 * Course category catalog + listing data.
 * Category overview pages load CMS fields from `GET /categories/:slug`;
 * courses come from `GET /categories/:slug/courses` (published only).
 */
import type {
  CategoryMeta,
  CategoryMentorshipCtaData,
  CategoryPageData,
  CoursesMegaMenuData,
} from "@/types/category";
import type { Course } from "@/types/home";
import type { PageHeroFeature, PageHeroStat } from "@/types/page-hero";
import { getBackendJson, str } from "@/lib/backend-content";
import { snapCourseRating } from "@/lib/course-rating";
import { COURSE_IDENTITIES } from "@/data/courseIdentity";
import {
  getCourseListingDate,
  getCourseOffer,
  buildCourseBatchSummary,
} from "@/data/courseOffers";
import {
  DEFAULT_COURSE_LISTING_CARD,
  parseCourseListingCard,
} from "@/data/courseListingCard";
import { parseCourseCmsPayload } from "@/data/courseCmsPayload";
import { cleanDurationText, resolveCourseDuration } from "@/data/courseDuration";

/**
 * Legacy static fallbacks used only when the categories API is unreachable.
 * New categories live in the CMS — do NOT add them here for pages to work.
 */
export const COURSE_CATEGORY_SLUGS = ["safe", "pmi", "kanban", "agile", "scrum"] as const;

/** Any published CMS category slug (not a closed union). */
export type CourseCategorySlug = string;

const CATEGORY_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Plausible kebab slug for `/{category}` routes — existence is validated by the API. */
export function isCourseCategorySlug(value: string): value is CourseCategorySlug {
  return CATEGORY_SLUG_RE.test(value) && value.length > 0 && value.length <= 64;
}

type BackendSeo = {
  title: string | null;
  description: string | null;
  keywordsJson?: unknown;
  canonicalUrl: string | null;
  robotsIndex: boolean | null;
  robotsFollow: boolean | null;
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogImageUrl?: string | null;
  ogType?: string | null;
  twitterCard?: string | null;
  twitterTitle?: string | null;
  twitterDescription?: string | null;
  twitterImageUrl?: string | null;
  structuredDataType?: string | null;
  structuredDataJson?: Record<string, unknown> | null;
} | null;

type BackendCategory = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  heroHeading: string | null;
  heroSubtext: string | null;
  enrolledAvatarsJson: unknown;
  enrolledLabel: string | null;
  heroFeaturesJson: unknown;
  primaryCtaLabel: string | null;
  primaryCtaHref: string | null;
  secondaryCtaLabel: string | null;
  secondaryCtaHref: string | null;
  heroImageUrl: string | null;
  heroImageAlt: string | null;
  heroStatsJson: unknown;
  mentorshipCtaJson: unknown;
  leadHeading: string | null;
  leadStatsJson: unknown;
  seo?: BackendSeo;
};

type BackendCourseBatch = {
  startDate?: string | Date | null;
  endDate?: string | Date | null;
  status?: string | null;
};

type BackendCourse = {
  id: string;
  slug: string;
  title: string;
  categorySlug?: string;
  shortDescription?: string | null;
  trainingDuration: string | null;
  featuredMediaUrl?: string | null;
  price?: string | number | null;
  originalPrice?: string | number | null;
  rating?: string | number | null;
  batches?: BackendCourseBatch[] | null;
  contentJson?: unknown;
};

const DEFAULT_COURSE_META = {
  image: "/images/courses/course-photo.jpg",
  trainingDuration: "2 Days Training",
  rating: 5,
};

const DEFAULT_MENTORSHIP: CategoryMentorshipCtaData = {
  titleBefore: "Engage in a discussion with professional and have a ",
  titleHighlight: "direct mentorship",
  titleAfter: ".",
  description: "Our goal is to assist you in finding the right path for your future.",
  ctaLabel: "Talk to Us",
  ctaHref: "#drop-query",
  image: "/images/course-detail/gril-cta.png",
  imageAlt: "Learner giving thumbs up while holding a laptop",
};

/** Static catalog kept for mega-menu / identity until those are fully CMS-driven. */
type CatalogCourse = {
  slug: string;
  title: string;
  category: CourseCategorySlug;
  trainingDuration?: string;
};

const COURSE_CATALOG: CatalogCourse[] = COURSE_IDENTITIES.map((course) => ({
  slug: course.slug,
  title: course.title,
  category: course.category,
  trainingDuration: course.trainingDuration,
}));

export function courseHref(category: string, slug: string): string {
  return `/${category}/${slug}`;
}

function stringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((v) => {
      if (typeof v === "string" && v.trim()) return v.trim();
      if (v && typeof v === "object") {
        const o = v as Record<string, unknown>;
        if (typeof o.url === "string" && o.url.trim()) return o.url.trim();
        if (typeof o.src === "string" && o.src.trim()) return o.src.trim();
      }
      return null;
    })
    .filter((v): v is string => Boolean(v));
}

function featuresFromJson(value: unknown, label: string): PageHeroFeature[] {
  if (!Array.isArray(value) || value.length === 0) {
    return [
      {
        id: "certifications",
        label: `Earn Globally Recognized Certifications from Top ${label} Accreditation Bodies.`,
      },
      {
        id: "experts",
        label: "Trained by Experienced Industry Experts with Over 15+ Years of Experience.",
      },
      {
        id: "hands-on",
        label: `Gain Hands-on Practical Experience with Our Top ${label} Certifications & Training.`,
      },
    ];
  }
  return value
    .filter((v): v is Record<string, unknown> => Boolean(v) && typeof v === "object")
    .map((v, i) => ({
      id: typeof v.id === "string" && v.id ? v.id : `feature-${i}`,
      label:
        typeof v.label === "string" && v.label
          ? v.label
          : typeof v.title === "string"
            ? v.title
            : "",
    }))
    .filter((f) => f.label);
}

function statsFromJson(value: unknown): PageHeroStat[] {
  const defaults: PageHeroStat[] = [
    { id: "enrolled", value: "500,000+", label: "Professional Enrolled", icon: "user", tone: "green" },
    { id: "trainers", value: "150+", label: "Global Trainers", icon: "users", tone: "amber" },
    { id: "workshops", value: "300+", label: "Workshops Every Month", icon: "building", tone: "pink" },
    { id: "countries", value: "130+", label: "Countries", icon: "globe", tone: "blue" },
  ];
  if (!Array.isArray(value) || value.length === 0) return defaults;

  const tones = new Set(["green", "amber", "pink", "blue"]);

  return value
    .filter((v): v is Record<string, unknown> => Boolean(v) && typeof v === "object")
    .map((v, i) => ({
      id: typeof v.id === "string" && v.id ? v.id : `stat-${i}`,
      value: typeof v.value === "string" ? v.value : "",
      label: typeof v.label === "string" ? v.label : "",
      icon: typeof v.icon === "string" && v.icon ? v.icon : "user",
      tone: tones.has(String(v.tone)) ? (v.tone as PageHeroStat["tone"]) : "green",
    }))
    .filter((s) => s.value || s.label);
}

function mentorshipFromJson(value: unknown): CategoryMentorshipCtaData {
  if (!value || typeof value !== "object") return { ...DEFAULT_MENTORSHIP };
  const v = value as Record<string, unknown>;
  return {
    titleBefore: str(v.titleBefore, DEFAULT_MENTORSHIP.titleBefore),
    titleHighlight: str(v.titleHighlight, DEFAULT_MENTORSHIP.titleHighlight),
    titleAfter: str(v.titleAfter, DEFAULT_MENTORSHIP.titleAfter),
    description: str(v.description, DEFAULT_MENTORSHIP.description),
    ctaLabel: str(v.ctaLabel, DEFAULT_MENTORSHIP.ctaLabel),
    ctaHref: str(v.ctaHref, DEFAULT_MENTORSHIP.ctaHref),
    image: str(v.image, DEFAULT_MENTORSHIP.image),
    imageAlt: str(v.imageAlt, DEFAULT_MENTORSHIP.imageAlt),
  };
}

function leadStatsFromJson(value: unknown) {
  if (!Array.isArray(value) || value.length === 0) return [];
  return value
    .filter((v): v is Record<string, unknown> => Boolean(v) && typeof v === "object")
    .map((v, i) => ({
      id: typeof v.id === "string" && v.id ? v.id : `lead-${i}`,
      icon: typeof v.icon === "string" && v.icon ? v.icon : "users",
      value: typeof v.value === "string" ? v.value : undefined,
      label: typeof v.label === "string" ? v.label : undefined,
    }))
    .filter((s) => s.value || s.label);
}

function mapBackendCategory(row: BackendCategory): CategoryPageData {
  const label = row.name;
  const avatars = stringList(row.enrolledAvatarsJson);

  return {
    category: {
      id: row.slug,
      slug: row.slug,
      label,
      description: row.description?.trim() || "",
    },
    breadcrumbs: [
      { id: "home", label: "Home", href: "/", isHome: true },
      { id: "current", label },
    ],
    heading: str(row.heroHeading, `Top ${label} Certification Courses & Training`),
    subtext: str(row.heroSubtext, `Gain essential ${label} skills with our Top ${label} certifications courses.`),
    enrolled: {
      avatars: avatars.length
        ? avatars
        : ["/user1.jpg", "/user2.jpg", "/user3.jpg", "/user4.jpg", "/user5.jpg"],
      label: str(row.enrolledLabel, "144,000+ Enrolled"),
    },
    features: featuresFromJson(row.heroFeaturesJson, label),
    primaryCta: {
      label: str(row.primaryCtaLabel, "Contact Learning Advisor"),
      href: str(row.primaryCtaHref, "/contact-us"),
    },
    secondaryCta: {
      label: str(row.secondaryCtaLabel, "View Schedules"),
      href: str(row.secondaryCtaHref, "#courses"),
    },
    heroImage: str(row.heroImageUrl, "/images/course-detail/hero-course-inner.webp"),
    heroImageAlt: str(row.heroImageAlt, `${label} certification training learner`),
    stats: statsFromJson(row.heroStatsJson),
    mentorshipCta: mentorshipFromJson(row.mentorshipCtaJson),
    lead: {
      heading: str(row.leadHeading, ""),
      stats: leadStatsFromJson(row.leadStatsJson),
    },
    seo: row.seo ?? null,
  };
}

/**
 * Optional offline fallback copy for older categories.
 * Missing slug ⇒ null (CMS-only categories need the API — no TS/deploy change required).
 */
const STATIC_CATEGORY_META: Record<string, { label: string; description: string }> = {
  safe: {
    label: "SAFe®",
    description: "Scale Agile across the enterprise with AI-empowered SAFe® certification courses.",
  },
  pmi: {
    label: "PMI",
    description: "Lead projects and Agile transformations with PMI PMP®, DAF®, and DAL® certifications.",
  },
  kanban: {
    label: "Kanban",
    description:
      "Improve flow and delivery predictability with Kanban System Design and Scrum Better with Kanban.",
  },
  agile: {
    label: "Agile",
    description: "Build professional coaching skills with ICAgile ICP-ACC certification training.",
  },
  scrum: {
    label: "Scrum",
    description:
      "Professional Scrum Master™ certifications including PSM-AI Essentials — apply AI responsibly inside Scrum.",
  },
};

function staticCategoryPage(slug: string): CategoryPageData | null {
  const meta = STATIC_CATEGORY_META[slug];
  if (!meta) return null;

  return mapBackendCategory({
    id: slug,
    slug,
    name: meta.label,
    description: meta.description,
    heroHeading: null,
    heroSubtext: null,
    enrolledAvatarsJson: null,
    enrolledLabel: null,
    heroFeaturesJson: null,
    primaryCtaLabel: null,
    primaryCtaHref: null,
    secondaryCtaLabel: null,
    secondaryCtaHref: null,
    heroImageUrl: null,
    heroImageAlt: null,
    heroStatsJson: null,
    mentorshipCtaJson: null,
    leadHeading: null,
    leadStatsJson: null,
    seo: null,
  });
}

function toNumber(value: string | number | null | undefined, fallback: number): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const n = Number(value);
    if (Number.isFinite(n)) return n;
  }
  return fallback;
}

function formatBatchDate(value: string | Date | null | undefined): string | null {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}

function mapBackendCourse(course: BackendCourse, categorySlug: string): Course {
  const cms = parseCourseCmsPayload(course.contentJson, course.slug);
  const listing = parseCourseListingCard(cms.listingCard);
  // Static offer is a last-resort fallback; CMS / course row prices win first.
  const offer = getCourseOffer(course.slug);
  const summary = buildCourseBatchSummary(course.slug, cms.offer || offer);
  const batchDate = formatBatchDate(course.batches?.[0]?.startDate);

  // If price is explicitly in CMS / DB, respect it (including null/empty).
  const hasCmsPrice = Boolean(cms.offer && "price" in cms.offer && cms.offer.price !== undefined);
  const hasDbPrice = course.price !== undefined;

  let price: number | null = null;
  if (hasCmsPrice && typeof cms.offer.price === "number" && cms.offer.price > 0) {
    price = cms.offer.price;
  } else if (hasDbPrice && course.price != null && Number(course.price) > 0) {
    price = Number(course.price);
  } else if (!hasCmsPrice && !hasDbPrice && typeof offer?.price === "number" && offer.price > 0) {
    price = offer.price;
  } else if (typeof summary.price === "number" && summary.price > 0) {
    price = summary.price;
  }

  let originalPrice: number | null = null;
  if (cms.offer && typeof cms.offer.originalPrice === "number" && cms.offer.originalPrice > 0) {
    originalPrice = cms.offer.originalPrice;
  } else if (course.originalPrice != null && Number(course.originalPrice) > 0) {
    originalPrice = Number(course.originalPrice);
  } else if (!hasCmsPrice && !hasDbPrice && typeof offer?.originalPrice === "number" && offer.originalPrice > 0) {
    originalPrice = offer.originalPrice;
  } else if (typeof summary.originalPrice === "number" && summary.originalPrice > 0) {
    originalPrice = summary.originalPrice;
  }

  const dateLabel =
    listing.date.label.trim() ||
    batchDate ||
    (offer ? getCourseListingDate(course.slug) : "Upcoming");
  const durationLabel = resolveCourseDuration({
    contentJson: course.contentJson,
    listingCardDuration: listing.duration.label,
    dbDuration: course.trainingDuration,
    slug: course.slug,
  });

  const earlyBirdActive = Boolean(summary.earlyBirdActive);
  const earlyBirdMaxUsers = earlyBirdActive ? (summary.earlyBirdMaxUsers ?? null) : null;

  return {
    id: course.slug,
    slug: course.slug,
    title: course.title,
    category: categorySlug,
    image: course.featuredMediaUrl?.trim() || DEFAULT_COURSE_META.image,
    date: dateLabel,
    bonusLabel: listing.bonus.label.trim() || DEFAULT_COURSE_LISTING_CARD.bonus.label,
    trainingDuration: durationLabel,
    rating: snapCourseRating(toNumber(course.rating, DEFAULT_COURSE_META.rating)),
    price,
    originalPrice: originalPrice && price && originalPrice > price ? originalPrice : null,
    earlyBirdActive,
    earlyBirdMaxUsers,
    listingCard: {
      assuredIcon: listing.assured.icon,
      assuredLabel: listing.assured.label.trim() || DEFAULT_COURSE_LISTING_CARD.assured.label,
      dateIcon: listing.date.icon,
      bonusIcon: listing.bonus.icon,
      durationIcon: listing.duration.icon,
      starIcon: listing.starIcon,
    },
  };
}

export async function getCourseCategorySlugs(): Promise<string[]> {
  const rows = await getBackendJson<BackendCategory[]>("/categories");
  if (rows && rows.length > 0) return rows.map((r) => r.slug);
  return [...COURSE_CATEGORY_SLUGS];
}

export async function getCategoryMeta(slug: string): Promise<CategoryMeta | null> {
  const page = await getCategoryPageData(slug);
  return page?.category ?? null;
}

export async function getCategoryCourses(category: string): Promise<Course[]> {
  const rows = await getBackendJson<BackendCourse[]>(`/categories/${category}/courses`);
  // Backend returned successfully (including empty published list).
  if (rows) {
    return rows.map((c) => mapBackendCourse(c, c.categorySlug || category));
  }

  // Offline fallback: only courses that exist in the static identity catalog.
  if (!isCourseCategorySlug(category)) return [];
  const staticCourses = COURSE_CATALOG.filter((c) => c.category === category);
  if (staticCourses.length === 0) return [];

  return staticCourses.map((c) => {
    const offer = getCourseOffer(c.slug);
    const summary = buildCourseBatchSummary(c.slug, offer);
    const earlyBirdActive = Boolean(summary.earlyBirdActive);
    const earlyBirdMaxUsers = earlyBirdActive ? (summary.earlyBirdMaxUsers ?? null) : null;
    return {
      id: c.slug,
      slug: c.slug,
      title: c.title,
      category: c.category,
      image: DEFAULT_COURSE_META.image,
      date: getCourseListingDate(c.slug),
      bonusLabel: offer.bonusLabel || DEFAULT_COURSE_LISTING_CARD.bonus.label,
      trainingDuration: cleanDurationText(c.trainingDuration) || DEFAULT_COURSE_META.trainingDuration,
      rating: DEFAULT_COURSE_META.rating,
      price: summary.price ?? offer.price,
      originalPrice: summary.originalPrice ?? offer.originalPrice,
      earlyBirdActive,
      earlyBirdMaxUsers,
      listingCard: {
        assuredIcon: DEFAULT_COURSE_LISTING_CARD.assured.icon,
        assuredLabel: DEFAULT_COURSE_LISTING_CARD.assured.label,
        dateIcon: DEFAULT_COURSE_LISTING_CARD.date.icon,
        bonusIcon: DEFAULT_COURSE_LISTING_CARD.bonus.icon,
        durationIcon: DEFAULT_COURSE_LISTING_CARD.duration.icon,
        starIcon: DEFAULT_COURSE_LISTING_CARD.starIcon,
      },
    };
  });
}

export async function getCourseInCategory(
  category: string,
  courseSlug: string,
): Promise<Course | null> {
  const { resolveCourseSlug } = await import("@/data/courseIdentity");
  const canonicalSlug = resolveCourseSlug(courseSlug);
  const courses = await getCategoryCourses(category);
  return courses.find((c) => c.slug === canonicalSlug) ?? null;
}

/** Live All Courses mega menu — prefers backend, falls back to local catalog. */
export async function getCoursesMegaMenuData(): Promise<CoursesMegaMenuData> {
  const slugs = await getCourseCategorySlugs();
  const categories = await Promise.all(
    slugs.map(async (slug) => {
      const page = await getCategoryPageData(slug);
      const meta = page?.category;
      if (!meta) return null;
      const courses = await getCategoryCourses(slug);
      return {
        id: meta.id,
        slug: meta.slug,
        label: meta.label,
        description: meta.description,
        href: `/${meta.slug}`,
        courseCount: courses.length,
        courses: courses.map((course) => ({
          id: course.id,
          slug: course.slug,
          title: course.title,
          href: courseHref(course.category, course.slug),
          duration: course.trainingDuration,
        })),
      };
    }),
  );

  return { categories: categories.filter((c): c is NonNullable<typeof c> => Boolean(c)) };
}

export async function getAllCourseParams(): Promise<{ category: string; course: string }[]> {
  const slugs = await getCourseCategorySlugs();
  const nested = await Promise.all(
    slugs.map(async (category) => {
      const courses = await getCategoryCourses(category);
      return courses.map((c) => ({ category, course: c.slug }));
    }),
  );
  return nested.flat();
}

export async function getCategoryPageData(categorySlug: string): Promise<CategoryPageData | null> {
  if (!isCourseCategorySlug(categorySlug)) return null;

  const row = await getBackendJson<BackendCategory>(`/categories/${categorySlug}`);
  if (row) return mapBackendCategory(row);

  // Only older static categories have an offline fallback.
  return staticCategoryPage(categorySlug);
}

/** Other-category courses for the course-detail explore strip (excludes current category). */
export async function getExploreCoursesFromOtherCategories(
  excludeCategory: string,
  limit = 3,
): Promise<Course[]> {
  const slugs = (await getCourseCategorySlugs()).filter((s) => s !== excludeCategory);
  const nested = await Promise.all(slugs.map((s) => getCategoryCourses(s)));
  return nested.flat().slice(0, limit);
}
