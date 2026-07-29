/**
 * Interview questions listing + detail data.
 * Categories reuse course category catalog; cards can later come from an API.
 */
import { getCategoryMeta, getCourseCategorySlugs, isCourseCategorySlug } from "@/data/category";
import type { CourseCategorySlug } from "@/data/category";
import type {
  InterviewCategoryFilter,
  InterviewCategoryTone,
  InterviewQuestionCard,
  InterviewQuestionDetail,
  InterviewQuestionsListingData,
} from "@/types/interview-questions";

const CATEGORY_UI: Record<
  CourseCategorySlug,
  Pick<InterviewCategoryFilter, "icon" | "tone">
> = {
  safe: { icon: "rocket", tone: "orange" },
  pmi: { icon: "briefcase", tone: "teal" },
  kanban: { icon: "layers", tone: "sky" },
  agile: { icon: "zap", tone: "blue" },
};

const INTERVIEW_CARDS: Omit<InterviewQuestionCard, "href">[] = [
  {
    id: "agile-behavioral",
    slug: "agile-behavioral-interview-questions",
    title: "Behavioral Interview Questions and Answers for Agile Roles",
    categoryId: "agile",
    categoryLabel: "Agile",
    readTime: "25 mins",
    questionCount: 48,
    icon: "users",
    tone: "blue",
  },
  {
    id: "agile-methodology",
    slug: "agile-methodology-interview-questions",
    title: "Agile Methodology Interview Questions for 2026",
    categoryId: "agile",
    categoryLabel: "Agile",
    readTime: "30 mins",
    questionCount: 56,
    icon: "zap",
    tone: "blue",
  },
  {
    id: "scrum-master",
    slug: "scrum-master-interview-questions",
    title: "Scrum Master Interview Questions and Answers",
    categoryId: "scrum",
    categoryLabel: "Scrum",
    readTime: "35 mins",
    questionCount: 64,
    icon: "refresh",
    tone: "sky",
  },
  {
    id: "product-owner-scrum",
    slug: "product-owner-interview-questions",
    title: "Product Owner Interview Questions with Sample Answers",
    categoryId: "scrum",
    categoryLabel: "Scrum",
    readTime: "28 mins",
    questionCount: 42,
    icon: "briefcase",
    tone: "sky",
  },
  {
    id: "safe-practitioner",
    slug: "safe-practitioner-interview-questions",
    title: "SAFe® Practitioner Interview Questions and Answers",
    categoryId: "safe",
    categoryLabel: "SAFe®",
    readTime: "32 mins",
    questionCount: 50,
    icon: "rocket",
    tone: "orange",
  },
  {
    id: "safe-rte",
    slug: "release-train-engineer-interview-questions",
    title: "Release Train Engineer (RTE) Interview Questions",
    categoryId: "safe",
    categoryLabel: "SAFe®",
    readTime: "40 mins",
    questionCount: 38,
    icon: "layers",
    tone: "orange",
  },
  {
    id: "devops-engineer",
    slug: "devops-engineer-interview-questions",
    title: "DevOps Engineer Interview Questions and Answers",
    categoryId: "devops",
    categoryLabel: "DevOps",
    readTime: "45 mins",
    questionCount: 72,
    icon: "git",
    tone: "navy",
  },
  {
    id: "devops-ci-cd",
    slug: "ci-cd-interview-questions",
    title: "CI/CD Pipeline Interview Questions for Practitioners",
    categoryId: "devops",
    categoryLabel: "DevOps",
    readTime: "30 mins",
    questionCount: 44,
    icon: "shield",
    tone: "navy",
  },
  {
    id: "pmp-interview",
    slug: "project-manager-interview-questions",
    title: "Project Manager Interview Questions and Answers",
    categoryId: "project-management",
    categoryLabel: "Project Management",
    readTime: "35 mins",
    questionCount: 60,
    icon: "briefcase",
    tone: "teal",
  },
  {
    id: "cloud-aws",
    slug: "cloud-engineer-interview-questions",
    title: "Cloud Engineer Interview Questions for 2026",
    categoryId: "cloud",
    categoryLabel: "Cloud",
    readTime: "38 mins",
    questionCount: 55,
    icon: "cloud",
    tone: "slate",
  },
  {
    id: "cloud-security",
    slug: "cloud-security-interview-questions",
    title: "Cloud Security Interview Questions and Answers",
    categoryId: "cloud",
    categoryLabel: "Cloud",
    readTime: "33 mins",
    questionCount: 40,
    icon: "shield",
    tone: "slate",
  },
  {
    id: "agile-coach",
    slug: "agile-coach-interview-questions",
    title: "Agile Coach Interview Questions with Expert Answers",
    categoryId: "agile",
    categoryLabel: "Agile",
    readTime: "30 mins",
    questionCount: 36,
    icon: "users",
    tone: "blue",
  },
];

function withHref(card: Omit<InterviewQuestionCard, "href">): InterviewQuestionCard {
  return {
    ...card,
    href: `/resources/interview-questions/${card.slug}`,
  };
}

export async function getInterviewQuestionsListingData(): Promise<InterviewQuestionsListingData> {
  const slugs = await getCourseCategorySlugs();
  const cards = INTERVIEW_CARDS.map(withHref);

  const categories: InterviewCategoryFilter[] = [
    {
      id: "all",
      slug: "all",
      label: "All Categories",
      count: cards.length,
      icon: "layers",
      tone: "blue",
    },
  ];

  for (const slug of slugs) {
    const meta = await getCategoryMeta(slug);
    if (!meta) continue;
    if (!isCourseCategorySlug(slug)) continue;
    const ui = CATEGORY_UI[slug];
    categories.push({
      id: meta.id,
      slug: meta.slug,
      label: meta.label,
      count: cards.filter((c) => c.categoryId === meta.id).length,
      icon: ui.icon,
      tone: ui.tone,
    });
  }

  return { categories, cards };
}

export async function getInterviewQuestionSlugs(): Promise<string[]> {
  return INTERVIEW_CARDS.map((c) => c.slug);
}

export async function getInterviewQuestionBySlug(
  slug: string,
): Promise<InterviewQuestionDetail | null> {
  const card = INTERVIEW_CARDS.find((c) => c.slug === slug);
  if (!card) return null;

  const full = withHref(card);
  const label = card.categoryLabel;

  const beginner = [
    {
      id: "b1",
      question: `Do you prefer working in a team or independently in a ${label} role?`,
      answer: `Both matter. Share a balanced answer: you collaborate well with cross-functional partners, communicate openly, and can also own tasks independently when needed. Give one short example of teamwork and one of individual ownership, then connect both to delivering ${label} outcomes.`,
    },
    {
      id: "b2",
      question: `What makes a strong ${label} professional in today’s market?`,
      answer:
        "Strong candidates combine framework knowledge with real delivery experience, clear communication, and the ability to adapt practices to team and business context — not just textbook definitions.",
    },
    {
      id: "b3",
      question: `How do you measure success in a ${label} role?`,
      answer:
        "Success is measured through outcomes: predictable delivery, quality, stakeholder trust, continuous improvement, and sustainable team performance — not activity alone.",
    },
    {
      id: "b4",
      question: "Describe a challenge you faced and how you resolved it.",
      answer:
        "Use a concise STAR structure: situation, task, action, and result. Emphasize collaboration, trade-offs, and measurable impact so interviewers can follow your decision-making.",
    },
    {
      id: "b5",
      question: `How do you stay updated with ${label} practices?`,
      answer:
        "Mention practical habits: communities of practice, certification refreshers, retrospectives, reading case studies, and applying one improvement at a time with your team.",
    },
  ];

  const advanced = [
    {
      id: "a1",
      question: `How would you scale ${label} practices across multiple teams?`,
      answer:
        "Discuss alignment on outcomes, shared cadences, clear ownership, dependency management, and coaching over process policing. Show how you balance autonomy with enterprise visibility.",
    },
    {
      id: "a2",
      question: `Tell us about a time you influenced stakeholders without formal authority.`,
      answer:
        "Focus on listening, framing value in business terms, data-backed recommendations, and co-creating a path forward. Highlight trust-building and measurable results.",
    },
    {
      id: "a3",
      question: `How do you handle conflicting priorities in a ${label} delivery environment?`,
      answer:
        "Explain prioritization frameworks, transparent trade-offs, risk communication, and negotiating scope/time/quality with stakeholders while protecting team sustainability.",
    },
    {
      id: "a4",
      question: "What metrics would you introduce to improve predictability?",
      answer:
        "Talk about flow metrics (cycle time, throughput, WIP), forecast quality, defect escape rate, and qualitative signals from retros — then how you’d act on them.",
    },
    {
      id: "a5",
      question: `Describe how you coach a struggling ${label} team.`,
      answer:
        "Start with diagnosis (people, process, product, tech), set a safe environment, pick one high-leverage improvement, coach through practice, and track progress over 2–3 iterations.",
    },
  ];

  return {
    ...full,
    description: `Prepare for your next ${label} interview with curated questions, practical answers, and role-focused talking points.`,
    breadcrumbs: [
      { id: "home", label: "Home", href: "/", isHome: true },
      { id: "resources", label: "Resources", href: "/resources" },
      {
        id: "interview-questions",
        label: "Interview Questions",
        href: "/resources/interview-questions",
      },
      { id: "current", label: card.title },
    ],
    heroImage: "/images/course-detail/hero-course-inner.webp",
    heroImageAlt: `${label} interview preparation`,
    introduction: {
      heading: "Introduction",
      paragraphs: [
        `Behavioral and role-based interview questions help employers understand how you think, collaborate, and deliver in real ${label} environments. Preparing structured answers builds confidence and clarity under pressure.`,
        `Use this guide to practice foundational and advanced prompts. Each answer is designed to help you communicate impact, judgment, and practical experience — so you stand out in your next interview.`,
      ],
    },
    longDescription: {
      heading: "Description",
      subheading: "How to Prepare for a Behavioral Interview?",
      preview:
        "A candidate should remember that there are only sometimes when there is a correct answer to behavioral questions. As the sole purpose of these questions is to understand an interviewee's personality traits, your answer must be completely honest and far from being fabricated. Avoid sounding scripted, and present real-life instances to give the interviewer an accurate idea of how you think and anticipate. Your responses will serve as a standard for your future performance.",
      more: `For ${label} interviews, prepare 4–6 STAR stories covering teamwork, conflict, delivery under pressure, stakeholder management, and continuous improvement. Keep each answer concise (60–90 seconds), quantify impact where possible, and end with what you learned. Practice out loud so your delivery feels natural — confident, not rehearsed.`,
    },
    qaTitle: card.title,
    beginner,
    advanced,
    coupon: {
      discountLabel: "10% OFF",
      code: "SKILL10",
      expiresLabel: "Coupon Expires 27/07",
    },
  };
}

export function getToneClasses(tone: string) {
  const map: Record<
    string,
    { accent: string; soft: string; iconBg: string; label: string; arrow: string }
  > = {
    blue: {
      accent: "#1D59AB",
      soft: "rgba(29,89,171,0.08)",
      iconBg: "#1D59AB",
      label: "text-[#1D59AB]",
      arrow: "bg-[#E8F1FC] text-[#1D59AB] group-hover:bg-[#1D59AB] group-hover:text-white",
    },
    navy: {
      accent: "#00438E",
      soft: "rgba(0,67,142,0.08)",
      iconBg: "#00438E",
      label: "text-[#00438E]",
      arrow: "bg-[#E6EEF8] text-[#00438E] group-hover:bg-[#00438E] group-hover:text-white",
    },
    sky: {
      accent: "#3B77C9",
      soft: "rgba(59,119,201,0.1)",
      iconBg: "#3B77C9",
      label: "text-[#3B77C9]",
      arrow: "bg-[#EAF2FB] text-[#3B77C9] group-hover:bg-[#3B77C9] group-hover:text-white",
    },
    orange: {
      accent: "#EA4E1A",
      soft: "rgba(234,78,26,0.08)",
      iconBg: "#EA4E1A",
      label: "text-[#EA4E1A]",
      arrow: "bg-[#FFF1EB] text-[#EA4E1A] group-hover:bg-[#EA4E1A] group-hover:text-white",
    },
    teal: {
      accent: "#0B7A75",
      soft: "rgba(11,122,117,0.08)",
      iconBg: "#0B7A75",
      label: "text-[#0B7A75]",
      arrow: "bg-[#E6F5F4] text-[#0B7A75] group-hover:bg-[#0B7A75] group-hover:text-white",
    },
    slate: {
      accent: "#334155",
      soft: "rgba(51,65,85,0.08)",
      iconBg: "#334155",
      label: "text-[#334155]",
      arrow: "bg-[#F1F5F9] text-[#334155] group-hover:bg-[#334155] group-hover:text-white",
    },
  };

  const key = (tone || "blue").trim();
  if (map[key]) return map[key];
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(key)) {
    const accent =
      key.length === 4
        ? `#${key[1]}${key[1]}${key[2]}${key[2]}${key[3]}${key[3]}`
        : key;
    const raw = accent.slice(1);
    const n = Number.parseInt(raw, 16);
    const r = (n >> 16) & 255;
    const g = (n >> 8) & 255;
    const b = n & 255;
    return {
      accent,
      soft: `rgba(${r},${g},${b},0.08)`,
      iconBg: accent,
      label: "text-slate-700",
      arrow: "bg-slate-100 text-slate-700 group-hover:bg-slate-700 group-hover:text-white",
    };
  }
  return map.blue;
}
