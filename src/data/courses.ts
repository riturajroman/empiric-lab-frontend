/**
 * Course page content getters.
 *
 * Per-course copy + commercial offer come from CMS (`Course.contentJson` via
 * `getCourseCmsBundle`), with static files as fallback. Shared chrome (inquiry
 * form, certificate shell, SAFe exam defaults) stays here. Explore section is
 * separate and not CMS-driven.
 */
import { getCourseCmsBundle, type CourseCmsBundle } from "@/data/courseCms";
import {
  getStaticCourseContentBySlug,
  type CoursePageContent,
} from "@/data/courseContentBySlug";
import {
  DEFAULT_EXAM_GUIDE,
  emptyCourseCmsPayload,
} from "@/data/courseCmsPayload";
import {
  buildCourseBatchesSection,
  buildCourseBatchSummary,
  getCourseOffer,
} from "@/data/courseOffers";
import { resolveCourseSlug } from "@/data/courseIdentity";
import {
  cleanDurationText,
  resolveCourseDuration,
} from "@/data/courseDuration";
import { ADVISOR_FORM_HREF } from "@/lib/contact-href";
import type {
  CourseBodyData,
  CourseHeroData,
  CourseHighlightsData,
  CourseInfoItem,
  CourseNextStepCtaData,
  CourseSectionKey,
} from "@/types/courses";

const ALL_SECTION_KEYS: CourseSectionKey[] = [
  "overview",
  "curriculum",
  "batches",
  "about",
  "objectives",
  "exam",
  "test",
  "faq",
];

/** Maps a BODY_TABS `targetId` (DOM anchor id) to its admin-toggleable section key. */
const TAB_TARGET_TO_SECTION: Record<string, CourseSectionKey> = {
  overview: "overview",
  curriculum: "curriculum",
  batches: "batches",
  "about-certification": "about",
  "learning-objectives": "objectives",
  "exam-guide": "exam",
  faq: "faq",
};

const SHARED_INQUIRY = {
  title: "Request More Information",
  subtitle:
    "Share your details and our learning advisor will get back to you shortly.",
  firstNameLabel: "First name",
  firstNamePlaceholder: "Enter your first name",
  lastNameLabel: "Last name",
  lastNamePlaceholder: "Enter your last name",
  emailLabel: "E-mail",
  emailPlaceholder: "Enter your email id",
  phoneLabel: "Phone",
  phonePlaceholder: "Enter your phone number",
  countryCode: "+91",
  messageLabel: "Message",
  messagePlaceholder: "Tell us about your learning goals",
  termsPrefix: "By Signing up, you agree to our ",
  termsLabel: "Terms & Conditions",
  termsHref: "/terms-conditions",
  privacyConnector: " and our ",
  privacyLabel: "Privacy and Policy",
  privacyHref: "/privacy-policy",
  submitLabel: "Request Information",
};

/** Fallback test block chrome when CMS has no course-specific test. */
const DEFAULT_TEST = {
  title: "AI-Empowered SAFe Practice Test",
  enrolledLabel: "Enrolled students this week",
  enrolledExtra: "+42",
  avatars: [
    "https://d8woh22woc6bf.cloudfront.net/courses/192308a8-2291-4b35-a459-529f858d745f-original.webp",
    "https://d8woh22woc6bf.cloudfront.net/courses/25b5c962-67f1-4287-8d1a-fd8437529fe5-original.webp",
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
    description:
      "Explore this certification training with Empiric Management Solutions.",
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
    highlightHeading: "Course Highlights",
    highlightItems: [
      {
        id: "h1",
        icon: "lucide:headset",
        text: "Live instructor-led training with certified experts",
      },
    ],
    glanceTitle: "Course at a Glance",
    glanceCtaLabel: "Download Curriculum",
    glanceRows: [
      { id: "duration", label: "Course duration", value: "2 days / 16 hours" },
      { id: "certification", label: "Certification", value: courseLabel },
      { id: "exam-format", label: "Exam format", value: "See exam guide" },
      { id: "passing-score", label: "Passing score", value: "See exam guide" },
      { id: "prerequisites", label: "Prerequisites", value: "None required" },
      { id: "renewal", label: "Credential renewal", value: "See exam guide" },
    ],
    overviewBadge: "Course Overview",
    overviewTitle: `${courseLabel} Overview`,
    overviewDescription:
      "This course helps professionals build practical skills and prepare for a globally recognized certification.",
    overviewFeatures: [
      { id: "f1", icon: "lucide:check", label: "Instructor-led learning" },
      { id: "f2", icon: "lucide:check", label: "Practical exercises" },
      { id: "f3", icon: "lucide:check", label: "Certification preparation" },
    ],
    curriculumTitle: `${courseLabel} Curriculum`,
    curriculumDownloadLabel: "Download Curriculum",
    modules: [
      {
        id: "mod-1",
        title: "Module 1: Foundations",
        content:
          "Core concepts, principles, and practices covered in this course.",
      },
    ],
    batchesBadge: "Batch Schedule",
    batchesTitle: "Batch Schedule",
    aboutBadge: "About Certification",
    aboutTitle: "About the Course",
    aboutItems: [
      {
        id: "c1",
        title: "What you will learn",
        content:
          "Practical skills and frameworks aligned to the certification outcomes.",
      },
    ],
    objectivesBadge: "Learning Objectives",
    objectivesTitle: "What You Will Learn",
    objectives: [
      {
        id: "o1",
        number: "01",
        icon: "lightbulb",
        title: "Build Core Skills",
        description:
          "Apply the course framework with confidence in real-world scenarios.",
      },
    ],
    faqBadge: "Frequently Asked Questions",
    faqTitle: `${courseLabel} FAQs`,
    faqs: [
      {
        id: "faq-1",
        question: "Who should attend this course?",
        answer:
          "Professionals who want to strengthen their skills and earn a recognized certification.",
      },
    ],
    nextStepEyebrow: "TAKE THE NEXT STEP",
    nextStepTitleBefore: "Ready to Prepare for Your ",
    nextStepHighlight: courseLabel,
    nextStepTitleAfter: " Certification?",
    nextStepDescription: "",
    nextStepPrimaryLabel: "View Upcoming Batch",
    nextStepPrimaryHref: "#batches",
    nextStepSecondaryLabel: "View all Schedules",
    nextStepSecondaryHref: "#batches",
    nextStepImage:
      "https://d8woh22woc6bf.cloudfront.net/courses/9a0c964c-2369-4fe2-8cf5-e776d3f4de41-original.webp",
    nextStepImageAlt: "Course advisor ready to help you enroll",
  };
}

export function buildHeroDataFromBundle(
  bundle: CourseCmsBundle,
  category = "safe",
  categoryLabel?: string,
  courseSlug = "",
  fallbackTitle = "Certification Course",
): CourseHeroData {
  const content = bundle.page ?? fallbackContent(fallbackTitle);
  const offer =
    bundle.offer ??
    getCourseOffer(resolveCourseSlug(courseSlug || bundle.page?.slug || ""));
  const hero = bundle.hero;

  const resolvedDuration = resolveCourseDuration({
    glanceRows: content.glanceRows,
    contentJson: bundle.page,
    dbDuration: bundle.trainingDuration,
    slug: courseSlug || bundle.page?.slug || "",
  });

  // Prefer CMS info grid; keep duration/credential in sync with resolved duration and page copy.
  const infoItems: CourseInfoItem[] = (hero?.infoItems ?? []).map((item) => {
    if (item.id === "duration") {
      return {
        ...item,
        value: (resolvedDuration ||
          cleanDurationText(item.value) ||
          item.value) as string,
      };
    }
    if (item.id === "credential") {
      return { ...item, value: (content.credential || item.value) as string };
    }
    return item;
  });

  return {
    breadcrumbs: [
      { id: "home", label: "Home", href: "/", isHome: true },
      { id: category, label: categoryLabel || category, href: `/${category}` },
      {
        id: "current",
        label: content.title || fallbackTitle,
      },
    ],
    partnerStrip: (() => {
      const strip = hero?.partnerStrip;
      const logos =
        strip?.logos?.filter((l) => l.src?.trim()).slice(0, 2) ??
        (hero?.guaranteeBar?.partnerLogoImage
          ? [
              {
                id: "partner-logo-1",
                src: hero.guaranteeBar.partnerLogoImage,
                alt:
                  hero.guaranteeBar.partnerLogoAlt ||
                  content.partnerTitle ||
                  "Partner logo",
              },
            ]
          : []);
      return {
        logos,
        accentText:
          strip?.accentText?.trim() ||
          content.badge ||
          "Official certification course",
        title:
          strip?.title?.trim() ||
          content.partnerTitle ||
          hero?.guaranteeBar?.partnerTitle ||
          "Official Partner",
      };
    })(),
    titleBefore: content.titleBefore,
    titleHighlight: content.titleHighlight,
    titleAfter: content.titleAfter,
    description: content.description,
    infoItems:
      infoItems.length > 0
        ? infoItems
        : [
            {
              id: "duration",
              icon: "clock",
              tone: "purple",
              label: "Duration",
              value: resolvedDuration,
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
    primaryCta: hero?.primaryCta ?? {
      label: "View Upcoming Dates",
      href: "#batches",
    },
    secondaryCta: hero?.secondaryCta ?? {
      label: "Download Course Brochure",
      href: "#brochure",
    },
    highlights: content.heroBullets,
    courseId: bundle.courseId,
    brochurePdfs: bundle.brochurePdfs ?? [],
    pricingCard: {
      image: hero?.pricingCard?.image ?? "/images/course-detail/hero.jpg",
      imageAlt:
        hero?.pricingCard?.imageAlt ??
        "Professional reviewing analytics during live training",
      liveBadge:
        hero?.pricingCard?.liveBadge ?? "LIVE, PRACTITIONER-LED TRAINING",
      feeLabel: hero?.pricingCard?.feeLabel ?? "COURSE FEE",
      price:
        offer.price != null && Number(offer.price) > 0
          ? Number(offer.price)
          : null,
      originalPrice:
        offer.originalPrice != null && Number(offer.originalPrice) > 0
          ? Number(offer.originalPrice)
          : null,
      examFeeBadge: offer.examFeeBadge,
      features: content.pricingFeatures,
      ctaLabel: hero?.pricingCard?.ctaLabel ?? "Check Schedule & Enroll",
      ctaHref: hero?.pricingCard?.ctaHref ?? "#enroll",
      noPrereqLabel:
        hero?.pricingCard?.noPrereqLabel ?? "No prerequisites required",
      advisorLabel:
        hero?.pricingCard?.advisorLabel ?? "Advisor support available",
    },
    metrics: (
      hero?.trustBar?.stats ?? [
        {
          id: "rating",
          icon: "star",
          tone: "purple" as const,
          value: "4.9/5",
          label: "learner rating",
        },
        {
          id: "learners",
          icon: "users",
          tone: "purple" as const,
          value: "10,000+",
          label: "learners worldwide",
        },
      ]
    )
      .filter((stat) => {
        const id = (stat.id || "").toLowerCase();
        const label = (stat.label || "").toLowerCase();
        const value = (stat.value || "").toLowerCase();
        // Format/learning mode already shown in the info grid — don't repeat here.
        if (id === "mode" || id === "live") return false;
        if (value === "live" && /instructor/.test(label)) return false;
        if (/instructor-led/.test(label)) return false;
        return Boolean(stat.value?.trim() || stat.label?.trim());
      })
      .slice(0, 2)
      .map((stat) => ({
        id: stat.id || "",
        value: stat.value || "",
        label: stat.label || "",
      })),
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
  const bundle = courseSlug
    ? await getCourseCmsBundle(category, courseSlug)
    : null;
  const content =
    bundle?.page ??
    (courseSlug ? getStaticCourseContentBySlug(courseSlug) : null) ??
    fallbackContent(courseLabel);
  const offer = bundle?.offer ?? getCourseOffer(resolveCourseSlug(courseSlug));

  const effectiveBundle: CourseCmsBundle = bundle ?? {
    ...emptyCourseCmsPayload(resolveCourseSlug(courseSlug), category),
    page: content,
    offer,
  };

  return buildHeroDataFromBundle(
    effectiveBundle,
    category,
    categoryLabel,
    courseSlug,
    courseLabel,
  );
}

export function buildHighlightsDataFromBundle(
  bundle: CourseCmsBundle,
  fallbackTitle = "Certification Course",
): CourseHighlightsData {
  const content = bundle.page ?? fallbackContent(fallbackTitle);

  return {
    badge: content.highlightBadge,
    heading: content.highlightHeading || "Course Highlights",
    courseTitle: content.title,
    courseId: bundle.courseId,
    curriculumPdfs: bundle.curriculumPdfs ?? [],
    items: content.highlightItems,
    glance: {
      title: content.glanceTitle,
      rows: content.glanceRows,
      ctaLabel: content.glanceCtaLabel || "Download Curriculum",
    },
  };
}

export async function getCourseHighlightsData(
  courseSlug = "",
  category = "",
): Promise<CourseHighlightsData> {
  const bundle =
    courseSlug && category
      ? await getCourseCmsBundle(category, courseSlug)
      : null;
  const content =
    bundle?.page ??
    (courseSlug ? getStaticCourseContentBySlug(courseSlug) : null) ??
    fallbackContent("Certification Course");

  const effectiveBundle: CourseCmsBundle = bundle ?? {
    ...emptyCourseCmsPayload(resolveCourseSlug(courseSlug), category),
    page: content,
    offer: getCourseOffer(resolveCourseSlug(courseSlug)),
  };

  return buildHighlightsDataFromBundle(effectiveBundle, "Certification Course");
}

export function buildBodyDataFromBundle(
  bundle: CourseCmsBundle,
  category = "",
  courseSlug = "",
  fallbackTitle = "Certification Course",
): CourseBodyData {
  const canonicalSlug = resolveCourseSlug(
    courseSlug || bundle.page?.slug || "",
  );
  const content = bundle.page ?? fallbackContent(fallbackTitle);
  const offer = bundle.offer ?? getCourseOffer(canonicalSlug);
  const certificateImage =
    bundle.certificateImage ?? "/images/course-detail/certificate.png";
  const certificateImageAlt =
    bundle.certificateImageAlt ?? "Course completion certificate preview";
  const certificateCtaLabel =
    bundle.certificateCtaLabel || "Connect With Us on LinkedIn";
  const certificateShareTitle = bundle.certificateShareTitle || content.title;
  const certificateShareMessage =
    bundle.certificateShareMessage ||
    `Proud to share my ${content.title} credential from Empiric Management Solutions! ${offer.shareHashtags}`;

  const examGuide = content.examGuide ?? DEFAULT_EXAM_GUIDE;

  const sectionStatus = content.sectionStatus ?? {};
  const hiddenSections = ALL_SECTION_KEYS.filter(
    (key) => sectionStatus[key] === "draft",
  );
  const tabs = BODY_TABS.filter((tab) => {
    if (!tab.targetId) return true;
    const key = TAB_TARGET_TO_SECTION[tab.targetId];
    return !key || sectionStatus[key] !== "draft";
  });

  const testCms = content.test;
  const customAvatars = (testCms?.avatars ?? []).filter(
    (url: unknown): url is string =>
      typeof url === "string" && Boolean(url.trim()),
  );
  const test = {
    ...DEFAULT_TEST,
    ...(testCms ?? {}),
    avatars: customAvatars.length > 0 ? customAvatars : DEFAULT_TEST.avatars,
    decorationImage: DEFAULT_TEST.decorationImage,
    ctaHref: testCms?.ctaHref?.trim() || DEFAULT_TEST.ctaHref,
  };

  return {
    tabs,
    hiddenSections,
    overview: {
      badge: content.overviewBadge || "Course Overview",
      title: content.overviewTitle,
      description: content.overviewDescription,
      features: content.overviewFeatures,
    },
    curriculum: {
      badge: "Course Curriculum",
      title: content.curriculumTitle,
      downloadLabel: content.curriculumDownloadLabel || "Download Curriculum",
      courseTitle: content.title,
      courseId: bundle.courseId,
      curriculumPdfs: bundle.curriculumPdfs ?? [],
      modules: content.modules,
    },
    aboutCertification: {
      badge: content.aboutBadge || "About Certification",
      title: content.aboutTitle,
      items: content.aboutItems,
    },
    objectives: {
      badge: content.objectivesBadge || "Learning Objectives",
      title: content.objectivesTitle,
      items: content.objectives,
    },
    batches: buildCourseBatchesSection(canonicalSlug, offer, {
      badge: content.batchesBadge,
      title: content.batchesTitle,
    }),
    examGuide,
    test,
    faq: {
      badge: content.faqBadge || "Frequently Asked Questions",
      title: content.faqTitle,
      items: content.faqs,
    },
    certificate: {
      image: certificateImage,
      imageAlt: certificateImageAlt,
      ctaLabel: certificateCtaLabel,
      linkedinUrl:
        bundle.certificateLinkedinUrl ||
        "https://www.linkedin.com/company/empiric-management-solutions/",
      shareTitle: certificateShareTitle,
      shareMessage: certificateShareMessage,
    },
    inquiryForm: SHARED_INQUIRY,
    batchSummary: buildCourseBatchSummary(canonicalSlug, offer),
    courseId: bundle.courseId,
    courseSlug: canonicalSlug,
    courseTitle: content.title,
    categorySlug: category || undefined,
    curriculumPdfs: bundle.curriculumPdfs ?? [],
  };
}

export async function getCourseBodyData(
  courseSlug = "",
  category = "",
): Promise<CourseBodyData> {
  const canonicalSlug = resolveCourseSlug(courseSlug);
  const bundle =
    courseSlug && category
      ? await getCourseCmsBundle(category, courseSlug)
      : null;
  const content =
    bundle?.page ??
    (courseSlug ? getStaticCourseContentBySlug(courseSlug) : null) ??
    fallbackContent("Certification Course");
  const offer = bundle?.offer ?? getCourseOffer(canonicalSlug);

  const effectiveBundle: CourseCmsBundle = bundle ?? {
    ...emptyCourseCmsPayload(canonicalSlug, category),
    page: content,
    offer,
  };

  return buildBodyDataFromBundle(
    effectiveBundle,
    category,
    courseSlug,
    "Certification Course",
  );
}

export function buildNextStepDataFromBundle(
  bundle: CourseCmsBundle,
  courseSlug = "",
  fallbackTitle = "Certification",
): CourseNextStepCtaData {
  const content = bundle.page ?? fallbackContent(fallbackTitle);
  const offer =
    bundle.offer ?? getCourseOffer(courseSlug || bundle.page?.slug || "");

  return {
    eyebrow: content.nextStepEyebrow || "TAKE THE NEXT STEP",
    titleBefore: content.nextStepTitleBefore || "Ready to Prepare for Your ",
    titleHighlight: content.nextStepHighlight,
    titleAfter: content.nextStepTitleAfter ?? " Certification?",
    description: content.nextStepDescription || offer.nextStepDescription,
    primaryCta: {
      label: "View Upcoming Batch",
      href: "#batches",
    },
    secondaryCta: {
      label: "Talk to Advisor",
      href: ADVISOR_FORM_HREF,
    },
    image:
      content.nextStepImage ||
      "https://d8woh22woc6bf.cloudfront.net/courses/9a0c964c-2369-4fe2-8cf5-e776d3f4de41-original.webp",
    imageAlt:
      content.nextStepImageAlt || "Course advisor ready to help you enroll",
  };
}

export async function getCourseNextStepCtaData(
  courseSlug = "",
  category = "",
): Promise<CourseNextStepCtaData> {
  const bundle =
    courseSlug && category
      ? await getCourseCmsBundle(category, courseSlug)
      : null;
  const content =
    bundle?.page ??
    (courseSlug ? getStaticCourseContentBySlug(courseSlug) : null) ??
    fallbackContent("Certification");
  const offer = bundle?.offer ?? getCourseOffer(courseSlug);

  const effectiveBundle: CourseCmsBundle = bundle ?? {
    ...emptyCourseCmsPayload(resolveCourseSlug(courseSlug), category),
    page: content,
    offer,
  };

  return buildNextStepDataFromBundle(
    effectiveBundle,
    courseSlug,
    "Certification",
  );
}

export function buildCourseDataFromBundle(
  bundle: CourseCmsBundle,
  category = "safe",
  categoryLabel?: string,
  courseSlug = "",
) {
  return {
    heroData: buildHeroDataFromBundle(
      bundle,
      category,
      categoryLabel,
      courseSlug,
    ),
    highlightsData: buildHighlightsDataFromBundle(bundle),
    bodyData: buildBodyDataFromBundle(bundle, category, courseSlug),
    nextStepData: buildNextStepDataFromBundle(bundle, courseSlug),
  };
}
