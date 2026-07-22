/**
 * Reference books / ebooks listing by course category.
 */
import { getCategoryMeta, getCourseCategorySlugs } from "@/data/category";
import type { CourseCategorySlug } from "@/data/category";
import { getToneClasses } from "@/data/interview-questions";
import type {
  EbookCard,
  EbookCategoryFilter,
  ReferenceBooksListingData,
} from "@/types/reference-books";

export { getToneClasses };

const CATEGORY_UI: Record<
  CourseCategorySlug,
  Pick<EbookCategoryFilter, "icon" | "tone">
> = {
  agile: { icon: "zap", tone: "blue" },
  scrum: { icon: "refresh", tone: "sky" },
  safe: { icon: "rocket", tone: "orange" },
  devops: { icon: "git", tone: "navy" },
  "project-management": { icon: "briefcase", tone: "teal" },
  cloud: { icon: "cloud", tone: "slate" },
};

const CARD_IMAGE = "/images/courses/course-photo.jpg";

const EBOOK_CARDS: EbookCard[] = [
  {
    id: "agile-fundamentals-ebook",
    slug: "agile-fundamentals-handbook",
    title: "Agile Fundamentals Handbook",
    description: "Core Agile values, principles, and team practices in one practical guide.",
    categoryId: "agile",
    categoryLabel: "Agile",
    pages: "48 pages",
    format: "PDF",
    image: CARD_IMAGE,
    icon: "zap",
    tone: "blue",
  },
  {
    id: "agile-coaching-playbook",
    slug: "agile-coaching-playbook",
    title: "Agile Coaching Playbook",
    description: "Facilitation scripts and coaching moves for everyday delivery challenges.",
    categoryId: "agile",
    categoryLabel: "Agile",
    pages: "36 pages",
    format: "PDF",
    image: CARD_IMAGE,
    icon: "zap",
    tone: "blue",
  },
  {
    id: "scrum-master-guide",
    slug: "scrum-master-field-guide",
    title: "Scrum Master Field Guide",
    description: "Events, anti-patterns, and facilitation tips for new and experienced SMs.",
    categoryId: "scrum",
    categoryLabel: "Scrum",
    pages: "52 pages",
    format: "PDF",
    image: CARD_IMAGE,
    icon: "refresh",
    tone: "sky",
  },
  {
    id: "product-owner-ebook",
    slug: "product-owner-essentials",
    title: "Product Owner Essentials",
    description: "Backlog strategies, stakeholder alignment, and outcome-focused delivery.",
    categoryId: "scrum",
    categoryLabel: "Scrum",
    pages: "40 pages",
    format: "PDF",
    image: CARD_IMAGE,
    icon: "refresh",
    tone: "sky",
  },
  {
    id: "safe-pi-planning-ebook",
    slug: "safe-pi-planning-handbook",
    title: "SAFe PI Planning Handbook",
    description: "A step-by-step handbook for planning, dependencies, and train syncs.",
    categoryId: "safe",
    categoryLabel: "SAFe®",
    pages: "60 pages",
    format: "PDF",
    image: CARD_IMAGE,
    icon: "rocket",
    tone: "orange",
  },
  {
    id: "safe-rte-checklist",
    slug: "rte-operating-checklist",
    title: "RTE Operating Checklist",
    description: "Cadence checklists and health metrics for Release Train Engineers.",
    categoryId: "safe",
    categoryLabel: "SAFe®",
    pages: "28 pages",
    format: "PDF",
    image: CARD_IMAGE,
    icon: "rocket",
    tone: "orange",
  },
  {
    id: "devops-value-stream-ebook",
    slug: "devops-value-stream-guide",
    title: "DevOps Value Stream Guide",
    description: "Map flow, find bottlenecks, and prioritize improvements that stick.",
    categoryId: "devops",
    categoryLabel: "DevOps",
    pages: "44 pages",
    format: "PDF",
    image: CARD_IMAGE,
    icon: "git",
    tone: "navy",
  },
  {
    id: "devops-metrics-ebook",
    slug: "devops-metrics-that-matter",
    title: "DevOps Metrics That Matter",
    description: "Lead time, deploy frequency, and change fail rate — explained simply.",
    categoryId: "devops",
    categoryLabel: "DevOps",
    pages: "32 pages",
    format: "PDF",
    image: CARD_IMAGE,
    icon: "git",
    tone: "navy",
  },
  {
    id: "pmp-exam-ebook",
    slug: "pmp-exam-prep-companion",
    title: "PMP Exam Prep Companion",
    description: "ECO overview, domain tips, and a study plan built for working pros.",
    categoryId: "project-management",
    categoryLabel: "Project Management",
    pages: "68 pages",
    format: "PDF",
    image: CARD_IMAGE,
    icon: "briefcase",
    tone: "teal",
  },
  {
    id: "pm-stakeholder-ebook",
    slug: "stakeholder-communication-kit",
    title: "Stakeholder Communication Kit",
    description: "Templates and patterns for clearer status, risk, and escalation updates.",
    categoryId: "project-management",
    categoryLabel: "Project Management",
    pages: "34 pages",
    format: "PDF",
    image: CARD_IMAGE,
    icon: "briefcase",
    tone: "teal",
  },
  {
    id: "cloud-career-ebook",
    slug: "cloud-career-roadmap-2026",
    title: "Cloud Career Roadmap 2026",
    description: "Role maps, certification sequences, and portfolio ideas hiring managers notice.",
    categoryId: "cloud",
    categoryLabel: "Cloud",
    pages: "42 pages",
    format: "PDF",
    image: CARD_IMAGE,
    icon: "cloud",
    tone: "slate",
  },
  {
    id: "cloud-fundamentals-ebook",
    slug: "cloud-fundamentals-primer",
    title: "Cloud Fundamentals Primer",
    description: "Architecture basics, shared responsibility, and cost-aware design habits.",
    categoryId: "cloud",
    categoryLabel: "Cloud",
    pages: "38 pages",
    format: "PDF",
    image: CARD_IMAGE,
    icon: "cloud",
    tone: "slate",
  },
];

export async function getReferenceBooksListingData(): Promise<ReferenceBooksListingData> {
  const slugs = await getCourseCategorySlugs();

  const categoryItems: EbookCategoryFilter[] = [];
  for (const slug of slugs) {
    const meta = await getCategoryMeta(slug);
    if (!meta) continue;

    const count = EBOOK_CARDS.filter((c) => c.categoryId === slug).length;
    if (count === 0) continue;

    const ui = CATEGORY_UI[slug];
    categoryItems.push({
      id: slug,
      slug,
      label: meta.label,
      count,
      icon: ui.icon,
      tone: ui.tone,
    });
  }

  const categories: EbookCategoryFilter[] = [
    {
      id: "all",
      slug: "all",
      label: "All Categories",
      count: EBOOK_CARDS.length,
      icon: "layers",
      tone: "blue",
    },
    ...categoryItems,
  ];

  return {
    categories,
    cards: EBOOK_CARDS,
    webinarsHeading: "Upcoming Webinars",
    webinarsSubtext:
      "Pair your reading with live sessions led by practitioners across Agile, SAFe, and more.",
    cta: {
      eyebrow: "Want guided learning beyond ebooks?",
      heading: "Talk to our counsellors and pick the right certification path.",
      ctaLabel: "Get Free Guidance",
      ctaHref: "/contact-us",
    },
  };
}
