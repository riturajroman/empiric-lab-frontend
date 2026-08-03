/**
 * Canonical course identity: SEO titles, URL slugs, certificate assets.
 * Old short slugs redirect to these via proxy.ts.
 */

export type CourseIdentity = {
  /** Canonical URL slug under /{category}/{slug} */
  slug: string;
  category: string;
  /** Full marketing / SEO title */
  title: string;
  /** Meta description */
  seoDescription: string;
  /** Listing / card duration label */
  trainingDuration: string;
  /** Certificate preview shown in Course Overview sidebar */
  certificateImage: string;
  certificateImageAlt: string;
  /** Previous short slugs that should 301 to the canonical slug */
  legacySlugs?: string[];
};

export const COURSE_IDENTITIES: CourseIdentity[] = [
  {
    slug: "ai-empowered-leading-safe-agilist-certification-training",
    category: "safe",
    title: "AI-Empowered Leading SAFe® Agilist Certification Training",
    seoDescription:
      "Join AI-Empowered Leading SAFe® Agilist Certification Training with Empiric Management Solutions. Live instructor-led classes, exam fee included, and SAFe® Agilist exam prep.",
    trainingDuration: "2 Days Training",
    certificateImage: "/images/course-detail/course-inner/ai-empowered-safe-agilist.jpg",
    certificateImageAlt: "AI-Empowered Leading SAFe® Agilist certificate preview",
    legacySlugs: ["ai-empowered-safe-agilist"],
  },
  {
    slug: "ai-empowered-safe-scrum-master-certification-training",
    category: "safe",
    title: "AI-Empowered SAFe® Scrum Master (SSM) Certification Training",
    seoDescription:
      "Enroll in AI-Empowered SAFe® Scrum Master (SSM) Certification Training. Live online classes with exam fee, free retake support, and practitioner-led coaching.",
    trainingDuration: "2 Days Training",
    certificateImage: "/images/course-detail/course-inner/ai-empowered-safe-scrum-master.png",
    certificateImageAlt: "AI-Empowered SAFe® Scrum Master certificate preview",
    legacySlugs: ["ai-empowered-safe-scrum-master"],
  },
  {
    slug: "ai-empowered-safe-popm-certification-training",
    category: "safe",
    title:
      "AI-Empowered SAFe® Product Owner / Product Manager (POPM) Certification Training",
    seoDescription:
      "AI-Empowered SAFe® POPM Certification Training for Product Owners and Product Managers. Live instructor-led training with exam fee included.",
    trainingDuration: "2 Days Training",
    certificateImage: "/images/course-detail/course-inner/ai-empowered-popm.png",
    certificateImageAlt:
      "AI-Empowered SAFe® Product Owner / Product Manager certificate preview",
    legacySlugs: ["ai-empowered-popm"],
  },
  {
    slug: "safe-lean-portfolio-management-lpm-certification-training",
    category: "safe",
    title: "SAFe® Lean Portfolio Management (LPM) Certification Training",
    seoDescription:
      "SAFe® Lean Portfolio Management (LPM) Certification Training — align strategy with execution, apply Lean budgeting, and govern portfolio investments.",
    trainingDuration: "2 Days Training",
    certificateImage: "/images/course-detail/course-inner/ai-empowered-safe-agilist.jpg",
    certificateImageAlt: "SAFe® Lean Portfolio Management (LPM) certificate preview",
  },
  {
    slug: "ai-empowered-safe-release-train-engineer-rte-certification-training",
    category: "safe",
    title: "AI-Empowered SAFe® Release Train Engineer (RTE) Certification Training",
    seoDescription:
      "AI-Empowered SAFe® Release Train Engineer (RTE) Certification Training — facilitate PI Planning, coach ARTs, and use AI to improve program execution.",
    trainingDuration: "3 Days Training",
    certificateImage: "/images/course-detail/course-inner/ai-empowered-safe-agilist.jpg",
    certificateImageAlt: "AI-Empowered SAFe® RTE certificate preview",
  },
  {
    slug: "ai-empowered-safe-practice-consultant-spc-certification-training",
    category: "safe",
    title: "AI-Empowered SAFe® Implementing SAFe® (SPC) Certification Training",
    seoDescription:
      "AI-Empowered SAFe® Implementing SAFe® (SPC) Certification Training — lead enterprise SAFe® transformations and become a SAFe® Practice Consultant.",
    trainingDuration: "4 Days Training",
    certificateImage: "/images/course-detail/course-inner/ai-empowered-safe-agilist.jpg",
    certificateImageAlt: "AI-Empowered SAFe® Practice Consultant (SPC) certificate preview",
  },
  {
    slug: "pmp-certification-training",
    category: "pmi",
    title: "Project Management Professional (PMP®) Certification Training",
    seoDescription:
      "Project Management Professional (PMP®) Certification Training with 35 PMI Contact Hours, mock exams, and expert mentoring from Empiric Management Solutions.",
    trainingDuration: "35 Hours Training",
    certificateImage: "/images/course-detail/course-inner/pmp.png",
    certificateImageAlt: "PMP® Certification Training certificate preview",
    legacySlugs: ["pmp"],
  },
  {
    slug: "disciplined-agile-leadership-dal-certification-training",
    category: "pmi",
    title: "Disciplined Agile® Leadership (DAL®) Certification Training",
    seoDescription:
      "Disciplined Agile® Leadership (DAL®) Certification Training for leaders driving enterprise agility, transformation, and AI-enabled decision-making.",
    trainingDuration: "2 Days Training",
    certificateImage:
      "/images/course-detail/course-inner/disciplined-agile-leadership.webp",
    certificateImageAlt: "Disciplined Agile® Leadership certificate preview",
    legacySlugs: ["dal"],
  },
  {
    slug: "disciplined-agile-foundations-daf-certification-training",
    category: "pmi",
    title: "Disciplined Agile® Foundations (DAF®) Certification Training",
    seoDescription:
      "Disciplined Agile® Foundations (DAF®) Certification Training covering Agile, Lean, Scrum, Kanban, and choosing your Way of Working (WoW).",
    trainingDuration: "2 Days Training",
    certificateImage: "/images/course-detail/course-inner/pmi-daf.png",
    certificateImageAlt: "Disciplined Agile® Foundations certificate preview",
    legacySlugs: ["daf"],
  },
  {
    slug: "kanban-system-design-ksd-certification-training",
    category: "kanban",
    title: "Kanban System Design (KSD) Certification Training",
    seoDescription:
      "Kanban System Design (KSD) Certification Training with Accredited Kanban Trainers. Design workflows, manage WIP, and improve delivery flow.",
    trainingDuration: "2 Days Training",
    certificateImage: "/images/course-detail/course-inner/kanban-system-desing.webp",
    certificateImageAlt: "Kanban System Design (KSD) certificate preview",
    legacySlugs: ["kanban-system-design"],
  },
  {
    slug: "scrum-better-with-kanban-sbk-certification-training",
    category: "kanban",
    title: "Scrum Better with Kanban (SBK) Certification Training",
    seoDescription:
      "Scrum Better with Kanban (SBK) Certification Training — improve Scrum team flow with Kanban practices, WIP limits, and flow metrics.",
    trainingDuration: "1 Day Training",
    certificateImage: "/images/course-detail/course-inner/scrum-better-with-kanban.png",
    certificateImageAlt: "Scrum Better with Kanban certificate preview",
    legacySlugs: ["scrum-better-with-kanban"],
  },
  {
    slug: "agile-coaching-icp-acc-certification-training",
    category: "agile",
    title: "Agile Coaching (ICP-ACC) Certification Training",
    seoDescription:
      "ICAgile Agile Coaching (ICP-ACC) Certification Training with hands-on coaching practice. Globally recognized credential awarded on course completion.",
    trainingDuration: "3 Days Training",
    certificateImage: "/images/course-detail/course-inner/icp-acc.png",
    certificateImageAlt: "Agile Coaching (ICP-ACC) certificate preview",
    legacySlugs: ["icp-acc"],
  },
];

const BY_SLUG = new Map(COURSE_IDENTITIES.map((c) => [c.slug, c]));

/** Legacy short slug → canonical identity */
const BY_LEGACY_SLUG = new Map<string, CourseIdentity>();
for (const course of COURSE_IDENTITIES) {
  for (const legacy of course.legacySlugs ?? []) {
    BY_LEGACY_SLUG.set(legacy, course);
  }
}

export function getCourseIdentity(slug: string): CourseIdentity | null {
  return BY_SLUG.get(slug) ?? BY_LEGACY_SLUG.get(slug) ?? null;
}

/** Resolve any known slug (canonical or legacy) to the canonical slug. */
export function resolveCourseSlug(slug: string): string {
  return getCourseIdentity(slug)?.slug ?? slug;
}

export function getCourseCertificateMedia(slug: string): {
  image: string;
  imageAlt: string;
} {
  const identity = getCourseIdentity(slug);
  if (!identity) {
    return {
      image: "/images/course-detail/certificate.png",
      imageAlt: "Course completion certificate preview",
    };
  }
  return {
    image: identity.certificateImage,
    imageAlt: identity.certificateImageAlt,
  };
}

/** Permanent redirect targets for old short course URLs. */
export function getLegacyCourseRedirects(): {
  from: string;
  to: string;
}[] {
  return COURSE_IDENTITIES.flatMap((course) =>
    (course.legacySlugs ?? []).map((legacy) => ({
      from: `/${course.category}/${legacy}`,
      to: `/${course.category}/${course.slug}`,
    })),
  );
}
