/**
 * Practice exams listing + detail data.
 * Categories reuse course category catalog; cards can later come from an API.
 */
import { getCategoryMeta, getCourseCategorySlugs } from "@/data/category";
import type { CourseCategorySlug } from "@/data/category";
import { getToneClasses } from "@/data/interview-questions";
import type {
  PracticeExamBenefit,
  PracticeExamCard,
  PracticeExamCategoryFilter,
  PracticeExamDetail,
  PracticeExamsListingData,
  PracticeTestQuestion,
  PracticeTestSeries,
} from "@/types/practice-exams";

export { getToneClasses };

const CATEGORY_UI: Record<
  CourseCategorySlug,
  Pick<PracticeExamCategoryFilter, "icon" | "tone">
> = {
  agile: { icon: "zap", tone: "blue" },
  scrum: { icon: "refresh", tone: "sky" },
  safe: { icon: "rocket", tone: "orange" },
  devops: { icon: "git", tone: "navy" },
  "project-management": { icon: "briefcase", tone: "teal" },
  cloud: { icon: "cloud", tone: "slate" },
};

export const PRACTICE_EXAM_BENEFITS: PracticeExamBenefit[] = [
  {
    id: "practice",
    title: "Practice",
    description: "Use mock tests to practice your knowledge",
    icon: "book",
  },
  {
    id: "focus",
    title: "Focus",
    description: "Prepare in a simulated exam environment",
    icon: "filePlus",
  },
  {
    id: "smes",
    title: "SMEs",
    description: "A series of tests prepared by experts",
    icon: "gem",
  },
  {
    id: "reasoning",
    title: "Reasoning",
    description: "Each answer has an explanation so you understand the logic",
    icon: "percent",
  },
  {
    id: "upskill",
    title: "Upskill",
    description: "150,000+ professionals trained with us",
    icon: "user",
  },
  {
    id: "discount",
    title: "Discount",
    description: "Upto 30% discount on courses upon completion of exam",
    icon: "coins",
  },
];

const PRACTICE_EXAM_CARDS: Omit<PracticeExamCard, "href">[] = [
  {
    id: "agile-foundation-test",
    slug: "agile-foundation-practice-test",
    title: "Agile Foundation Practice Test",
    categoryId: "agile",
    categoryLabel: "Agile",
    duration: "60 mins",
    questionCount: 40,
    icon: "zap",
    tone: "blue",
  },
  {
    id: "scrum-master-test",
    slug: "scrum-master-practice-test",
    title: "Scrum Master Practice Test",
    categoryId: "scrum",
    categoryLabel: "Scrum",
    duration: "90 mins",
    questionCount: 80,
    icon: "refresh",
    tone: "sky",
  },
  {
    id: "product-owner-test",
    slug: "product-owner-practice-test",
    title: "Product Owner Practice Test",
    categoryId: "scrum",
    categoryLabel: "Scrum",
    duration: "75 mins",
    questionCount: 60,
    icon: "briefcase",
    tone: "sky",
  },
  {
    id: "safe-practitioner-test",
    slug: "safe-practitioner-practice-test",
    title: "SAFe® Practitioner Practice Test",
    categoryId: "safe",
    categoryLabel: "SAFe®",
    duration: "90 mins",
    questionCount: 45,
    icon: "rocket",
    tone: "orange",
  },
  {
    id: "devops-foundation-test",
    slug: "devops-foundation-practice-test",
    title: "DevOps Foundation Practice Test",
    categoryId: "devops",
    categoryLabel: "DevOps",
    duration: "60 mins",
    questionCount: 50,
    icon: "git",
    tone: "navy",
  },
  {
    id: "pmp-mock-test",
    slug: "pmp-mock-practice-test",
    title: "PMP® Mock Practice Test",
    categoryId: "project-management",
    categoryLabel: "Project Management",
    duration: "230 mins",
    questionCount: 180,
    icon: "briefcase",
    tone: "teal",
  },
  {
    id: "cloud-fundamentals-test",
    slug: "cloud-fundamentals-practice-test",
    title: "Cloud Fundamentals Practice Test",
    categoryId: "cloud",
    categoryLabel: "Cloud",
    duration: "70 mins",
    questionCount: 55,
    icon: "cloud",
    tone: "slate",
  },
  {
    id: "agile-coach-test",
    slug: "agile-coach-practice-test",
    title: "Agile Coach Practice Test",
    categoryId: "agile",
    categoryLabel: "Agile",
    duration: "80 mins",
    questionCount: 65,
    icon: "users",
    tone: "blue",
  },
];

function withHref(card: Omit<PracticeExamCard, "href">): PracticeExamCard {
  return {
    ...card,
    href: `/resources/practice-exams/${card.slug}`,
  };
}

export async function getPracticeExamsListingData(): Promise<PracticeExamsListingData> {
  const slugs = await getCourseCategorySlugs();
  const cards = PRACTICE_EXAM_CARDS.map(withHref);

  const categories: PracticeExamCategoryFilter[] = [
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

  return {
    categories,
    cards,
    benefits: PRACTICE_EXAM_BENEFITS,
  };
}

export async function getPracticeExamSlugs(): Promise<string[]> {
  return PRACTICE_EXAM_CARDS.map((c) => c.slug);
}

export async function getPracticeExamBySlug(
  slug: string,
): Promise<PracticeExamDetail | null> {
  const card = PRACTICE_EXAM_CARDS.find((c) => c.slug === slug);
  if (!card) return null;

  const full = withHref(card);
  const shortName = card.title.replace(/\s+Practice Test$/i, "");

  return {
    ...full,
    description: `Sharpen your ${card.categoryLabel} exam readiness with timed practice questions, detailed explanations, and real exam-style patterns.`,
    breadcrumbs: [
      { id: "home", label: "Home", href: "/", isHome: true },
      { id: "resources", label: "Resources", href: "/resources" },
      {
        id: "practice-exams",
        label: "Practice Exams",
        href: "/resources/practice-exams",
      },
      { id: "current", label: card.title },
    ],
    heroImage: "/images/course-detail/hero-course-inner.webp",
    heroImageAlt: `${card.title} practice exam`,
    benefits: PRACTICE_EXAM_BENEFITS,
    overview: {
      heading: `Overview on ${shortName} Practice Test`,
      paragraphs: [
        `Unlock Your Leadership Potential with a ${shortName} Certification!`,
        `Get the essential skills to lead Agile teams successfully for organizational success. Create the opportunity to grow and lift your career to totally new heights!`,
        `Enroll today and gear up to be a ${card.categoryLabel} and Agile project management expert. Our real-time practice tests are designed to mirror the actual exam, providing that added uplift you would require for preparation. With these practice tests, you can clear your certification exam without even having to retest. The way to success has been outlined in front of you!`,
        `The real exam contains 50 questions, and to pass, you need to answer 74% correctly. As this is a practice test, we have attempted to explain each question so that you may understand the right choice and have a basic knowledge of core principles.`,
        `Whether you are new to ${card.categoryLabel} or you're successfully using the Agile framework, you know that continuous learning matters. These Practice tests will help you embrace the principles and practices that lead to greater innovation, continual improvement, and overall success — and help you pass the certification exam on your first attempt.`,
        `Wish you good luck with your practice and final exam.`,
      ],
    },
    series: buildSeriesForExam(card),
    format: {
      heading: `What is the format for the ${shortName} Certification Exam?`,
      intro: `This ${shortName} exam comprises 50 questions of multiple-choice to be attempted in a given time frame of 60 minutes. This assessment evaluates a candidate's understanding of the core principles, its practices, and how they could implement them in a real situation.`,
      breakdownHeading: `Breakdown of ${shortName} Exam Questions`,
      breakdownIntro: [
        `The exam questions are divided into the following key areas, each representing a different percentage of the exam.`,
        `To achieve the certification, candidates must score at least 74% (37 out of 50 questions correct).`,
      ],
      rows: [
        { section: "Core Framework", percentage: "45 percent" },
        { section: "Roles & Responsibilities", percentage: "20 percent" },
        { section: "Artifacts", percentage: "15 percent" },
        { section: "Events & Ceremonies", percentage: "15 percent" },
        { section: "Leadership Responsibilities", percentage: "5 percent" },
      ],
    },
    faqs: [
      {
        id: "faq-1",
        question: "How many questions are in each practice series?",
        answer:
          "Each series mirrors exam-style coverage. The live runner uses a focused question set with a countdown timer so you can practice pacing just like the real exam.",
      },
      {
        id: "faq-2",
        question: "Can I change an answer after selecting it?",
        answer:
          "No. Once you select an option, it is locked — just like many proctored online exams — so you practice committing to your first best answer.",
      },
      {
        id: "faq-3",
        question: "What happens when time runs out?",
        answer:
          "The test auto-submits when the timer reaches zero. You’ll see your score, correct answers, and which questions you completed.",
      },
      {
        id: "faq-4",
        question: "Is this the same as the real certification exam?",
        answer:
          "This is a practice environment designed to simulate timing, question style, and decision pressure. Always refer to the official body for final exam rules.",
      },
    ],
    coupon: {
      discountLabel: "10% OFF",
      code: "SKILL10",
      expiresLabel: "Coupon Expires 27/07",
    },
  };
}

function buildSeriesForExam(card: Omit<PracticeExamCard, "href">): PracticeTestSeries[] {
  const baseTitle = card.title.replace(/\s+Practice Test$/i, "");
  return [1, 2, 3].map((n) => {
    const questions = buildQuestions(card.slug, n, 8);
    return {
      id: `${card.slug}-series-${n}`,
      title: `${baseTitle} Practice Test | SERIES ${n}`,
      rating: "5.0",
      enrolled: `${40 + n * 11}k+ Enrolled`,
      questionCount: questions.length,
      durationMins: Math.max(questions.length, 8),
      language: "English",
      questions,
    };
  });
}

function buildQuestions(
  examSlug: string,
  seriesNo: number,
  count: number,
): PracticeTestQuestion[] {
  return Array.from({ length: count }, (_, i) => {
    const n = i + 1;
    const correct = (["a", "b", "c", "d"] as const)[i % 4];
    return {
      id: `${examSlug}-s${seriesNo}-q${n}`,
      prompt: `Series ${seriesNo} · Q${n}. Which option best reflects sound practice for this scenario in a real project environment?`,
      options: [
        { id: "a", label: "Focus only on documentation and ignore team feedback" },
        { id: "b", label: "Collaborate with stakeholders and inspect progress frequently" },
        { id: "c", label: "Skip planning entirely and start delivery immediately" },
        { id: "d", label: "Wait until the end of the project to validate outcomes" },
      ],
      correctOptionId: correct,
    };
  });
}
