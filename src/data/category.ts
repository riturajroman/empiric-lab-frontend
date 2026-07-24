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

const COURSE_CATALOG: CatalogCourse[] = [
  // SAFe
  {
    slug: "ai-empowered-safe-agilist",
    title: "AI-Empowered SAFe Agilist Certification",
    category: "safe",
    trainingDuration: "2 Days Training",
  },
  {
    slug: "ai-empowered-safe-scrum-master",
    title: "AI-Empowered SAFe Scrum Master (SSM) Certification",
    category: "safe",
    trainingDuration: "2 Days Training",
  },
  {
    slug: "ai-empowered-popm",
    title: "AI-Empowered POPM Certification Training",
    category: "safe",
    trainingDuration: "2 Days Training",
  },
  // PMI
  {
    slug: "pmp",
    title: "PMP Certification Training",
    category: "pmi",
    trainingDuration: "35 Hours Training",
  },
  {
    slug: "dal",
    title: "Disciplined Agile Leadership (DAL) Certification",
    category: "pmi",
    trainingDuration: "2 Days Training",
  },
  {
    slug: "daf",
    title: "Disciplined Agile Foundations (DAF) Certification",
    category: "pmi",
    trainingDuration: "2 Days Training",
  },
  // Kanban
  {
    slug: "kanban-system-design",
    title: "Kanban System Design",
    category: "kanban",
    trainingDuration: "2 Days Training",
  },
  {
    slug: "scrum-better-with-kanban",
    title: "Scrum Better with Kanban",
    category: "kanban",
    trainingDuration: "1 Day Training",
  },
  // Agile
  {
    slug: "icp-acc",
    title: "ICP-ACC Agile Coaching",
    category: "agile",
    trainingDuration: "3 Days Training",
  },
];

const DEFAULT_COURSE_META = {
  image: "/images/courses/course-photo.jpg",
  date: "15 February 2025",
  bonusLabel: "Bonus:",
  trainingDuration: "2 Days Training",
  rating: 4,
  price: 35400,
  originalPrice: 65999,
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

  return COURSE_CATALOG.filter((c) => c.category === category).map((c) => ({
    id: c.slug,
    slug: c.slug,
    title: c.title,
    category: c.category,
    image: c.image ?? DEFAULT_COURSE_META.image,
    date: c.date ?? DEFAULT_COURSE_META.date,
    bonusLabel: c.bonusLabel ?? DEFAULT_COURSE_META.bonusLabel,
    trainingDuration: c.trainingDuration ?? DEFAULT_COURSE_META.trainingDuration,
    rating: c.rating ?? DEFAULT_COURSE_META.rating,
    price: c.price ?? DEFAULT_COURSE_META.price,
    originalPrice: c.originalPrice ?? DEFAULT_COURSE_META.originalPrice,
  }));
}

export async function getCourseInCategory(
  category: string,
  courseSlug: string,
): Promise<Course | null> {
  if (!isCourseCategorySlug(category)) return null;
  const courses = await getCategoryCourses(category);
  return courses.find((c) => c.slug === courseSlug) ?? null;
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
