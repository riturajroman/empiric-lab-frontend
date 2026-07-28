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
import { COURSE_IDENTITIES } from "@/data/courseIdentity";
import { getCourseListingDate, getCourseOffer } from "@/data/courseOffers";

export const COURSE_CATEGORY_SLUGS = ["safe", "pmi", "kanban", "agile"] as const;

export type CourseCategorySlug = (typeof COURSE_CATEGORY_SLUGS)[number];

export function isCourseCategorySlug(value: string): value is CourseCategorySlug {
  return (COURSE_CATEGORY_SLUGS as readonly string[]).includes(value);
}

type BackendSeo = {
  title: string | null;
  description: string | null;
  canonicalUrl: string | null;
  robotsIndex: boolean | null;
  robotsFollow: boolean | null;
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

type BackendCourse = {
  id: string;
  slug: string;
  title: string;
  categorySlug?: string;
  trainingDuration: string | null;
  featuredMediaUrl?: string | null;
  price?: string | number | null;
  originalPrice?: string | number | null;
  rating?: string | number | null;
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
  const defaults = [
    { id: "members", icon: "users", value: "3,00,000+", label: "Professionals Trained" },
    { id: "satisfaction", icon: "shield", value: "100%", label: "Success Rate" },
    { id: "countries", icon: "globe", value: "100+", label: "Countries" },
  ];
  if (!Array.isArray(value) || value.length === 0) return defaults;
  return value
    .filter((v): v is Record<string, unknown> => Boolean(v) && typeof v === "object")
    .map((v, i) => ({
      id: typeof v.id === "string" && v.id ? v.id : `lead-${i}`,
      icon: typeof v.icon === "string" && v.icon ? v.icon : "users",
      value: typeof v.value === "string" ? v.value : undefined,
      label: typeof v.label === "string" ? v.label : undefined,
    }));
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
      heading: str(row.leadHeading, "We have successfully served"),
      stats: leadStatsFromJson(row.leadStatsJson),
    },
    seo: row.seo ?? null,
  };
}

function staticCategoryPage(slug: CourseCategorySlug): CategoryPageData {
  const meta = {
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
  }[slug];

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

function mapBackendCourse(course: BackendCourse, categorySlug: string): Course {
  const offer = getCourseOffer(course.slug);
  return {
    id: course.slug,
    slug: course.slug,
    title: course.title,
    category: categorySlug,
    image: course.featuredMediaUrl?.trim() || DEFAULT_COURSE_META.image,
    date: getCourseListingDate(course.slug),
    bonusLabel: offer.bonusLabel,
    trainingDuration: course.trainingDuration?.trim() || DEFAULT_COURSE_META.trainingDuration,
    rating: toNumber(course.rating, DEFAULT_COURSE_META.rating),
    price: toNumber(course.price, offer.price),
    originalPrice: toNumber(course.originalPrice, offer.originalPrice),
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
  if (rows && rows.length > 0) {
    return rows.map((c) => mapBackendCourse(c, c.categorySlug || category));
  }

  // Dev / outage fallback — same catalog shape so cards stay pixel-identical.
  if (!isCourseCategorySlug(category)) return [];
  return COURSE_CATALOG.filter((c) => c.category === category).map((c) => {
    const offer = getCourseOffer(c.slug);
    return {
      id: c.slug,
      slug: c.slug,
      title: c.title,
      category: c.category,
      image: DEFAULT_COURSE_META.image,
      date: getCourseListingDate(c.slug),
      bonusLabel: offer.bonusLabel,
      trainingDuration: c.trainingDuration ?? DEFAULT_COURSE_META.trainingDuration,
      rating: DEFAULT_COURSE_META.rating,
      price: offer.price,
      originalPrice: offer.originalPrice,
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
  const row = await getBackendJson<BackendCategory>(`/categories/${categorySlug}`);
  if (row) return mapBackendCategory(row);

  if (!isCourseCategorySlug(categorySlug)) return null;
  return staticCategoryPage(categorySlug);
}
