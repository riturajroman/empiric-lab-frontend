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
  "agile",
  "scrum",
  "safe",
  "devops",
  "project-management",
  "cloud",
] as const;

export type CourseCategorySlug = (typeof COURSE_CATEGORY_SLUGS)[number];

export function isCourseCategorySlug(value: string): value is CourseCategorySlug {
  return (COURSE_CATEGORY_SLUGS as readonly string[]).includes(value);
}

const CATEGORY_META: Record<CourseCategorySlug, CategoryMeta> = {
  agile: {
    id: "agile",
    slug: "agile",
    label: "Agile",
    description:
      "Build agility across teams with practical Agile frameworks, coaching, and delivery practices.",
  },
  scrum: {
    id: "scrum",
    slug: "scrum",
    label: "Scrum",
    description:
      "Master Scrum roles, events, and artifacts with industry-recognized certification training.",
  },
  safe: {
    id: "safe",
    slug: "safe",
    label: "SAFe®",
    description:
      "Scale Agile across the enterprise with official SAFe® certification courses.",
  },
  devops: {
    id: "devops",
    slug: "devops",
    label: "DevOps",
    description:
      "Accelerate delivery with DevOps culture, automation, and continuous improvement skills.",
  },
  "project-management": {
    id: "project-management",
    slug: "project-management",
    label: "Project Management",
    description:
      "Lead projects with confidence through PMP and modern project management training.",
  },
  cloud: {
    id: "cloud",
    slug: "cloud",
    label: "Cloud",
    description:
      "Upskill for cloud and AI-powered roles with practical, career-focused programs.",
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
  { slug: "leading-safe", title: "Leading SAFe Certification", category: "safe" },
  { slug: "safe-popm", title: "SAFe POPM Certification", category: "safe" },
  { slug: "safe-scrum-master", title: "SAFe Scrum Master", category: "safe" },
  {
    slug: "safe-advanced-scrum-master",
    title: "SAFe Advanced Scrum Master",
    category: "safe",
  },
  { slug: "release-train-engineer", title: "Release Train Engineer", category: "safe" },
  { slug: "pi-planning", title: "PI Planning Training", category: "safe" },
  // Scrum
  { slug: "certified-scrum-master", title: "Certified Scrum Master", category: "scrum" },
  { slug: "cspo", title: "CSPO Certification", category: "scrum" },
  { slug: "professional-scrum-master", title: "Professional Scrum Master", category: "scrum" },
  {
    slug: "professional-scrum-product-owner",
    title: "Professional Scrum Product Owner",
    category: "scrum",
  },
  {
    slug: "scrum-master-career-accelerator",
    title: "Scrum Master Career Accelerator",
    category: "scrum",
  },
  {
    slug: "product-owner-career-accelerator",
    title: "Product Owner Career Accelerator",
    category: "scrum",
  },
  // Agile
  { slug: "icp-acc", title: "ICP-ACC Agile Coaching", category: "agile" },
  { slug: "kanban-system-design", title: "Kanban System Design", category: "agile" },
  {
    slug: "kanban-systems-improvement",
    title: "Kanban Systems Improvement",
    category: "agile",
  },
  { slug: "team-kanban-practitioner", title: "Team Kanban Practitioner", category: "agile" },
  { slug: "scrum-better-with-kanban", title: "Scrum Better with Kanban", category: "agile" },
  { slug: "agile-inner", title: "AI Empowered Agile Fundamentals", category: "agile" },
  // Project Management
  {
    slug: "pmp-certification",
    title: "PMP Certification Training",
    category: "project-management",
  },
  // Cloud / AI
  {
    slug: "ai-powered-product-manager",
    title: "AI Powered Product Manager",
    category: "cloud",
  },
  { slug: "ai-for-scrum-masters", title: "AI for Scrum Masters", category: "cloud" },
  { slug: "ai-for-product-owners", title: "AI for Product Owners", category: "cloud" },
  { slug: "ai-for-project-managers", title: "AI for Project Managers", category: "cloud" },
  {
    slug: "ai-driven-sprint-planning",
    title: "AI-Driven Sprint Planning",
    category: "cloud",
  },
  { slug: "ai-for-agile-leaders", title: "AI for Agile Leaders", category: "cloud" },
  // DevOps placeholders
  { slug: "devops-fundamentals", title: "DevOps Fundamentals", category: "devops" },
  { slug: "devops-inner", title: "DevOps Practitioner Training", category: "devops" },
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
