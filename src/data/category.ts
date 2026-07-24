/**
 * Course category catalog + listing data.
 *
 * Async getters so each can later swap to a real API without changing pages.
 */
import type {
  CategoryMeta,
  CategoryPageData,
  CoursesMegaMenuData,
} from "@/types/category";
import { COURSE_IDENTITIES } from "@/data/courseIdentity";
import { getCourseListingDate, getCourseOffer } from "@/data/courseOffers";
import type { Course } from "@/types/home";

export const COURSE_CATEGORY_SLUGS = [
  "safe",
  "pmi",
  "kanban",
  "agile",
] as const;

export type CourseCategorySlug = (typeof COURSE_CATEGORY_SLUGS)[number];

export function isCourseCategorySlug(value: string): value is CourseCategorySlug {
  return (COURSE_CATEGORY_SLUGS as readonly string[]).includes(value);
}

const CATEGORY_META: Record<CourseCategorySlug, CategoryMeta> = {
  safe: {
    id: "safe",
    slug: "safe",
    label: "SAFe®",
    description:
      "Scale Agile across the enterprise with AI-empowered SAFe® certification courses.",
  },
  pmi: {
    id: "pmi",
    slug: "pmi",
    label: "PMI",
    description:
      "Lead projects and Agile transformations with PMI PMP®, DAF®, and DAL® certifications.",
  },
  kanban: {
    id: "kanban",
    slug: "kanban",
    label: "Kanban",
    description:
      "Improve flow and delivery predictability with Kanban System Design and Scrum Better with Kanban.",
  },
  agile: {
    id: "agile",
    slug: "agile",
    label: "Agile",
    description:
      "Build professional coaching skills with ICAgile ICP-ACC certification training.",
  },
};

/** Catalog of courses keyed by category for listings and URL building. */
type CatalogCourse = {
  slug: string;
  title: string;
  category: CourseCategorySlug;
  image?: string;
  date?: string;
  bonusLabel?: string;
  trainingDuration?: string;
  rating?: number;
  price?: number;
  originalPrice?: number;
};

const COURSE_CATALOG: CatalogCourse[] = COURSE_IDENTITIES.map((course) => ({
  slug: course.slug,
  title: course.title,
  category: course.category,
  trainingDuration: course.trainingDuration,
}));

const DEFAULT_COURSE_META = {
  image: "/images/courses/course-photo.jpg",
  trainingDuration: "2 Days Training",
  rating: 5,
};

export function courseHref(category: string, slug: string): string {
  return `/${category}/${slug}`;
}

export async function getCourseCategorySlugs(): Promise<CourseCategorySlug[]> {
  return [...COURSE_CATEGORY_SLUGS];
}

export async function getCategoryMeta(
  slug: string,
): Promise<CategoryMeta | null> {
  if (!isCourseCategorySlug(slug)) return null;
  return CATEGORY_META[slug];
}

export async function getCategoryCourses(category: string): Promise<Course[]> {
  if (!isCourseCategorySlug(category)) return [];

  return COURSE_CATALOG.filter((c) => c.category === category).map((c) => {
    const offer = getCourseOffer(c.slug);
    return {
      id: c.slug,
      slug: c.slug,
      title: c.title,
      category: c.category,
      image: c.image ?? DEFAULT_COURSE_META.image,
      date: c.date ?? getCourseListingDate(c.slug),
      bonusLabel: c.bonusLabel ?? offer.bonusLabel,
      trainingDuration: c.trainingDuration ?? DEFAULT_COURSE_META.trainingDuration,
      rating: c.rating ?? DEFAULT_COURSE_META.rating,
      price: c.price ?? offer.price,
      originalPrice: c.originalPrice ?? offer.originalPrice,
    };
  });
}

export async function getCourseInCategory(
  category: string,
  courseSlug: string,
): Promise<Course | null> {
  if (!isCourseCategorySlug(category)) return null;
  const { resolveCourseSlug } = await import("@/data/courseIdentity");
  const canonicalSlug = resolveCourseSlug(courseSlug);
  const courses = await getCategoryCourses(category);
  return courses.find((c) => c.slug === canonicalSlug) ?? null;
}

/** Live All Courses mega menu — categories + courses from the catalog. */
export async function getCoursesMegaMenuData(): Promise<CoursesMegaMenuData> {
  const categories = await Promise.all(
    COURSE_CATEGORY_SLUGS.map(async (slug) => {
      const meta = CATEGORY_META[slug];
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

  return { categories };
}

export async function getAllCourseParams(): Promise<
  { category: string; course: string }[]
> {
  return COURSE_CATALOG.map((c) => ({
    category: c.category,
    course: c.slug,
  }));
}

export async function getCategoryPageData(
  categorySlug: string,
): Promise<CategoryPageData | null> {
  const category = await getCategoryMeta(categorySlug);
  if (!category) return null;

  return {
    category,
    breadcrumbs: [
      { id: "home", label: "Home", href: "/", isHome: true },
      { id: "current", label: category.label },
    ],
    heading: `Top ${category.label} Certification Courses & Training`,
    subtext: `Gain essential ${category.label} skills with our Top ${category.label} certifications courses.`,
    enrolled: {
      avatars: [
        "/user1.jpg",
        "/user2.jpg",
        "/user3.jpg",
        "/user4.jpg",
        "/user5.jpg",
      ],
      label: "144,000+ Enrolled",
    },
    features: [
      {
        id: "certifications",
        label: `Earn Globally Recognized Certifications from Top ${category.label} Accreditation Bodies.`,
      },
      {
        id: "experts",
        label: "Trained by Experienced Industry Experts with Over 15+ Years of Experience.",
      },
      {
        id: "hands-on",
        label: `Gain Hands-on Practical Experience with Our Top ${category.label} Certifications & Training.`,
      },
    ],
    primaryCta: {
      label: "Contact Learning Advisor",
      href: "/contact-us",
    },
    secondaryCta: {
      label: "View Schedules",
      href: "#courses",
    },
    heroImage: "/images/course-detail/hero-course-inner.webp",
    heroImageAlt: `${category.label} certification training learner`,
    stats: [
      {
        id: "enrolled",
        value: "500,000+",
        label: "Professional Enrolled",
        icon: "user",
        tone: "green",
      },
      {
        id: "trainers",
        value: "150+",
        label: "Global Trainers",
        icon: "users",
        tone: "amber",
      },
      {
        id: "workshops",
        value: "300+",
        label: "Workshops Every Month",
        icon: "building",
        tone: "pink",
      },
      {
        id: "countries",
        value: "130+",
        label: "Countries",
        icon: "globe",
        tone: "blue",
      },
    ],
    mentorshipCta: {
      titleBefore: "Engage in a discussion with professional and have a ",
      titleHighlight: "direct mentorship",
      titleAfter: ".",
      description:
        "Our goal is to assist you in finding the right path for your future.",
      ctaLabel: "Talk to Us",
      ctaHref: "#drop-query",
      image: "/images/course-detail/gril-cta.png",
      imageAlt: "Learner giving thumbs up while holding a laptop",
    },
  };
}
