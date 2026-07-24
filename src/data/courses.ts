/**
 * Course page content getters.
 *
 * Per-course copy comes from `courseContentBySlug.ts` (docs + missing sections).
 * Shared chrome (batches, inquiry form, certificate shell, SAFe exam/test defaults)
 * stays here so layout/components do not change.
 */
import { getCourseContentBySlug, type CoursePageContent } from "@/data/courseContentBySlug";
import type {
  CourseBodyData,
  CourseHeroData,
  CourseHighlightsData,
  CourseNextStepCtaData,
} from "@/types/courses";

const SHARED_BATCHES = {
  badge: "Batch Schedule",
  title: "RUNNING BATCHES",
  batches: [
    {
      id: "batch-1",
      timingBadge: "Weekday",
      discountBadge: "46% OFF",
      dateRange: "Aug 11 – Aug 12",
      timeRange: "IST 10:00 AM – 06:00 PM",
      modeLabel: "Online Classroom",
      batchTypeLabel: "Weekday Batch",
      trainerName: "Surya R Gandi",
      price: 35400,
      originalPrice: 65999,
      emiLabel: "EMI from ₹5,900/month",
      downloadLabel: "Download Curriculum",
      downloadHref: "#curriculum-download",
      enrollLabel: "Enroll Now",
      enrollHref: "#enroll",
    },
    {
      id: "batch-2",
      timingBadge: "Weekend",
      discountBadge: "46% OFF",
      dateRange: "Aug 16 – Aug 17",
      timeRange: "IST 09:30 AM – 05:30 PM",
      modeLabel: "Online Classroom",
      batchTypeLabel: "Weekend Batch",
      trainerName: "Surya R Gandi",
      price: 35400,
      originalPrice: 65999,
      emiLabel: "EMI from ₹5,900/month",
      downloadLabel: "Download Curriculum",
      downloadHref: "#curriculum-download",
      enrollLabel: "Enroll Now",
      enrollHref: "#enroll",
    },
  ],
} as const;

const SHARED_CERTIFICATE = {
  image: "/images/course-detail/certificate.png",
  imageAlt: "Course completion certificate preview",
  ctaLabel: "Shareable on LinkedIn",
  shareTitle: "Certification Achieved",
  shareMessage:
    "Proud to share my certification from Empiric Management Solutions! #Agile #Certification #Learning",
};

const SHARED_INQUIRY = {
  title: "Request More Information",
  subtitle: "Share your details and our learning advisor will get back to you shortly.",
  firstNameLabel: "First name",
  firstNamePlaceholder: "First name",
  lastNameLabel: "Last name",
  lastNamePlaceholder: "Last name",
  emailLabel: "E-mail",
  emailPlaceholder: "you@company.com",
  phoneLabel: "Phone",
  phonePlaceholder: "98765 43210",
  countryCode: "+91",
  messageLabel: "Message",
  messagePlaceholder: "Tell us about your learning goals",
  termsPrefix: "By Signing up, you agree to our ",
  termsLabel: "Terms & Conditions",
  termsHref: "/terms-conditions",
  privacyConnector: " and our ",
  privacyLabel: "Privacy and Policy",
  privacyHref: "/privacy-policy",
  submitLabel: "Talk to advisor",
};

const SHARED_BATCH_SUMMARY = {
  timingBadge: "Weekday",
  discountBadge: "46% OFF",
  dateRange: "Aug 11 – Aug 12",
  timeRange: "10:00 AM – 06:00 PM IST",
  modeLabel: "Online Classroom",
  batchTypeLabel: "Weekday Batch",
  instructorName: "Surya R Gandi",
  price: 35400,
  originalPrice: 65999,
  emiLabel: "EMI from ₹5,900/month",
  enrollLabel: "Enroll Now",
  enrollHref: "#enroll",
  viewDatesLabel: "View all Schedules",
  viewDatesHref: "#batches",
};

/** SAFe exam guide — shared across all SAFe courses (client reply). */
const SAFE_EXAM_GUIDE = {
  badge: "Exam Guide",
  title: "Prepare for the SAFe Certification Exam with Confidence",
  description:
    "Use this summary to plan your preparation, understand the exam structure, and avoid surprises after completing the course.",
  stats: [
    {
      id: "format",
      label: "FORMAT",
      value: "45 questions",
      hint: "90 minutes, closed book",
    },
    {
      id: "delivery",
      label: "DELIVERY",
      value: "Web-based",
      hint: "Closed book, no outside assistance",
    },
    {
      id: "attempts",
      label: "ATTEMPTS",
      value: "First two included",
      hint: "Use within the access window",
    },
    {
      id: "renewal",
      label: "RENEWAL",
      value: "Yearly",
      hint: "Membership + continuing education",
    },
  ],
};

/** SAFe test block — shared across all SAFe courses (client reply). */
const SAFE_TEST = {
  title: "AI-Empowered SAFe Practice Test",
  enrolledLabel: "Enrolled students this week",
  enrolledExtra: "+42",
  avatars: [
    "/images/course-detail/avatar1.png",
    "/images/course-detail/avatar2.png",
  ],
  domains: [
    {
      id: "d1",
      icon: "shield",
      title: "SAFe Principles Application",
      subtitle: "Master the core agile values at scale.",
    },
    {
      id: "d2",
      icon: "train",
      title: "Agile Release Train (ART) Coordination",
      subtitle: "Syncing multi-team delivery cycles.",
    },
    {
      id: "d3",
      icon: "calendar",
      title: "Program Increment (PI) Planning",
      subtitle: "Strategic alignment and execution.",
    },
  ],
  mockTestsLabel: "4 Mock Tests",
  durationLabel: "15 Mins",
  marksLabel: "80 Marks",
  ctaLabel: "Start Test Now",
  ctaHref: "#start-quiz",
  decorationImage: "/images/course-detail/test-bg.svg",
};

const BODY_TABS = [
  { id: "tab-overview", label: "Overview", targetId: "overview" },
  { id: "tab-curriculum", label: "Course Curriculum", targetId: "curriculum" },
  { id: "tab-batches", label: "Schedule", targetId: "batches" },
  {
    id: "tab-certification",
    label: "About Certification",
    targetId: "about-certification",
  },
  {
    id: "tab-objectives",
    label: "Learning Objectives",
    targetId: "learning-objectives",
  },
  { id: "tab-exam", label: "Exam Guide", targetId: "exam-guide" },
  { id: "tab-faq", label: "FAQ", targetId: "faq" },
  {
    id: "tab-phone",
    label: "+91 73 38 38 6668",
    href: "tel:+917338386668",
  },
];

function fallbackContent(courseLabel: string): CoursePageContent {
  return {
    slug: "",
    category: "safe",
    isSafe: true,
    title: courseLabel,
    shortTitle: courseLabel,
    badge: "OFFICIAL CERTIFICATION COURSE",
    titleBefore: courseLabel,
    titleHighlight: "",
    titleAfter: "",
    description: "Explore this certification training with Empiric Management Solutions.",
    duration: "2 Days",
    credential: "Certification",
    heroBullets: [
      "Live instructor-led certification training",
      "Official learning materials included",
      "Expert mentoring and exam preparation support",
      "Career-focused outcomes for practitioners and leaders",
    ],
    pricingFeatures: [
      {
        id: "workbook",
        icon: "book",
        tone: "purple",
        label: "Official course materials included",
      },
      {
        id: "practice",
        icon: "users",
        tone: "orange",
        label: "Practice support and guided preparation",
      },
      {
        id: "pathway",
        icon: "shield",
        tone: "teal",
        label: "Recognized credential pathway",
      },
    ],
    partnerTitle: "Trusted Training Partner",
    partnerDescription: "Delivered by experienced industry instructors.",
    highlightBadge: courseLabel,
    highlightItems: [
      {
        id: "h1",
        icon: "headset",
        text: "Live instructor-led training with certified experts",
      },
    ],
    glanceTitle: "Course at a Glance",
    glanceRows: [
      { id: "duration", label: "Course duration", value: "2 days / 16 hours" },
      { id: "certification", label: "Certification", value: courseLabel },
      { id: "exam-format", label: "Exam format", value: "See exam guide" },
      { id: "passing-score", label: "Passing score", value: "See exam guide" },
      { id: "prerequisites", label: "Prerequisites", value: "None required" },
      { id: "renewal", label: "Credential renewal", value: "See exam guide" },
    ],
    overviewTitle: `${courseLabel} Overview`,
    overviewDescription:
      "This course helps professionals build practical skills and prepare for a globally recognized certification.",
    overviewFeatures: [
      { id: "f1", icon: "check", label: "Instructor-led learning" },
      { id: "f2", icon: "check", label: "Practical exercises" },
      { id: "f3", icon: "check", label: "Certification preparation" },
    ],
    curriculumTitle: `${courseLabel} Curriculum`,
    modules: [
      {
        id: "mod-1",
        title: "Module 1: Foundations",
        content: "Core concepts, principles, and practices covered in this course.",
      },
    ],
    aboutTitle: "About the Course",
    aboutItems: [
      {
        id: "c1",
        title: "What you will learn",
        content: "Practical skills and frameworks aligned to the certification outcomes.",
      },
    ],
    objectivesTitle: "What You Will Learn",
    objectives: [
      {
        id: "o1",
        number: "01",
        icon: "lightbulb",
        title: "Build Core Skills",
        description: "Apply the course framework with confidence in real-world scenarios.",
      },
    ],
    faqTitle: `${courseLabel} FAQs`,
    faqs: [
      {
        id: "faq-1",
        question: "Who should attend this course?",
        answer:
          "Professionals who want to strengthen their skills and earn a recognized certification.",
      },
    ],
    nextStepHighlight: courseLabel,
  };
}

export async function getCourseHeroData(
  category = "safe",
  courseLabel = "AI-Empowered SAFe Agilist Certification",
  courseSlug = "",
): Promise<CourseHeroData> {
  const { getCategoryMeta } = await import("@/data/category");
  const categoryMeta = await getCategoryMeta(category);
  const categoryLabel = categoryMeta?.label ?? category;
  const categoryHref = `/${category}`;
  const content =
    (courseSlug ? getCourseContentBySlug(courseSlug) : null) ??
    fallbackContent(courseLabel);

  return {
    breadcrumbs: [
      { id: "home", label: "Home", href: "/", isHome: true },
      { id: category, label: categoryLabel, href: categoryHref },
      {
        id: "current",
        label: courseLabel,
      },
    ],
    badge: content.badge,
    titleBefore: content.titleBefore,
    titleHighlight: content.titleHighlight,
    titleAfter: content.titleAfter,
    description: content.description,
    infoItems: [
      {
        id: "duration",
        icon: "clock",
        tone: "purple",
        label: "Duration",
        value: content.duration,
      },
      {
        id: "format",
        icon: "monitor",
        tone: "orange",
        label: "Format",
        value: "Live Online",
      },
      {
        id: "learning",
        icon: "user",
        tone: "blue",
        label: "Learning",
        value: "Instructor-led",
      },
      {
        id: "credential",
        icon: "shield",
        tone: "teal",
        label: "Credential",
        value: content.credential,
      },
    ],
    primaryCta: {
      label: "View Upcoming Dates",
      href: "#upcoming-dates",
    },
    secondaryCta: {
      label: "Download Course Brochure",
      href: "#brochure",
    },
    highlights: content.heroBullets,
    pricingCard: {
      image: "/images/course-detail/hero.jpg",
      imageAlt: "Professional reviewing analytics during live training",
      liveBadge: "LIVE, PRACTITIONER-LED TRAINING",
      feeLabel: "COURSE FEE",
      price: 35400,
      examFeeBadge: content.isSafe ? "Exam fee included" : "Certification pathway included",
      features: content.pricingFeatures,
      ctaLabel: "Check Schedule & Enroll",
      ctaHref: "#enroll",
      noPrereqLabel: "No prerequisites required",
      advisorLabel: "Advisor support available",
    },
    trustBar: {
      stats: [
        {
          id: "rating",
          icon: "star",
          tone: "purple",
          value: "4.9/5",
          label: "Learner Rating",
          showStars: true,
        },
        {
          id: "learners",
          icon: "users",
          tone: "purple",
          value: "10,000+",
          label: "Learners Worldwide",
        },
        {
          id: "mode",
          icon: "live",
          tone: "green",
          value: "Live",
          label: "Instructor-Led",
        },
      ],
      trustedLabel: "The most trusted certification by leading organizations",
      logos: [
        { id: "intel", name: "Intel" },
        { id: "dell", name: "Dell" },
        { id: "cisco", name: "Cisco" },
        { id: "siemens", name: "Siemens" },
      ],
    },
    guaranteeBar: {
      guaranteeTitle: "7-Day Learning Guarantee",
      guaranteeDescription:
        "Not satisfied? Get a full refund within 7 days of your purchase.",
      partnerTitle: content.partnerTitle,
      partnerDescription: content.partnerDescription,
      partnerLogoAlt: content.partnerTitle,
    },
  };
}

export async function getCourseHighlightsData(
  courseSlug = "",
): Promise<CourseHighlightsData> {
  const content =
    (courseSlug ? getCourseContentBySlug(courseSlug) : null) ??
    fallbackContent("Certification Course");

  return {
    badge: content.highlightBadge,
    heading: "COURSE HIGHLIGHTS",
    items: content.highlightItems,
    glance: {
      title: content.glanceTitle,
      rows: content.glanceRows,
      ctaLabel: "Download Curriculum",
      ctaHref: "#curriculum",
    },
  };
}

export async function getCourseBodyData(
  courseSlug = "",
): Promise<CourseBodyData> {
  const content =
    (courseSlug ? getCourseContentBySlug(courseSlug) : null) ??
    fallbackContent("Certification Course");

  const examGuide = content.isSafe
    ? SAFE_EXAM_GUIDE
    : (content.examGuide ?? SAFE_EXAM_GUIDE);

  const test = content.isSafe
    ? SAFE_TEST
    : {
        ...SAFE_TEST,
        ...(content.test ?? {}),
        avatars: SAFE_TEST.avatars,
        decorationImage: SAFE_TEST.decorationImage,
        ctaHref: "#start-quiz",
      };

  return {
    tabs: BODY_TABS,
    overview: {
      badge: "Course Overview",
      title: content.overviewTitle,
      description: content.overviewDescription,
      features: content.overviewFeatures,
    },
    curriculum: {
      badge: "Course Curriculum",
      title: content.curriculumTitle,
      downloadLabel: "Download Curriculum",
      downloadHref: "#curriculum-download",
      modules: content.modules,
    },
    aboutCertification: {
      badge: "About Certification",
      title: content.aboutTitle,
      items: content.aboutItems,
    },
    objectives: {
      badge: "Learning Objectives",
      title: content.objectivesTitle,
      items: content.objectives,
    },
    batches: {
      ...SHARED_BATCHES,
      batches: [...SHARED_BATCHES.batches],
    },
    examGuide,
    test,
    faq: {
      badge: "Frequently Asked Questions",
      title: content.faqTitle,
      items: content.faqs,
    },
    certificate: {
      ...SHARED_CERTIFICATE,
      shareTitle: content.shortTitle,
      shareMessage: `Proud to share my ${content.shortTitle} credential from Empiric Management Solutions!`,
    },
    inquiryForm: SHARED_INQUIRY,
    batchSummary: SHARED_BATCH_SUMMARY,
  };
}

export async function getCourseNextStepCtaData(
  courseSlug = "",
): Promise<CourseNextStepCtaData> {
  const content =
    (courseSlug ? getCourseContentBySlug(courseSlug) : null) ??
    fallbackContent("Certification");

  return {
    eyebrow: "TAKE THE NEXT STEP",
    titleBefore: "Ready to Prepare for Your ",
    titleHighlight: content.nextStepHighlight,
    titleAfter: " Certification?",
    description:
      "Explore upcoming live batches or speak with a course advisor to find the right schedule for your goals.",
    primaryCta: { label: "View Upcoming Batch", href: "#batches" },
    secondaryCta: { label: "View all Schedules", href: "#batches" },
    image: "/images/course-detail/cta-person-original.png",
    imageAlt: "Course advisor ready to help you enroll",
  };
}
