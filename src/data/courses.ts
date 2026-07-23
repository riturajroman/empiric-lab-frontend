/**
 * Course page content.
 *
 * Every getter is `async` and returns a `Promise` so each function can later
 * be swapped for a real API call without changing the section components.
 */
import type {
  CourseBodyData,
  CourseHeroData,
  CourseHighlightsData,
  CourseNextStepCtaData,
} from "@/types/courses";

export async function getCourseHeroData(
  category = "safe",
  courseLabel = "AI-Empowered Leading SAFe Certification Training",
): Promise<CourseHeroData> {
  const { getCategoryMeta } = await import("@/data/category");
  const categoryMeta = await getCategoryMeta(category);
  const categoryLabel = categoryMeta?.label ?? category;
  const categoryHref = `/${category}`;

  return {
    breadcrumbs: [
      { id: "home", label: "Home", href: "/", isHome: true },
      { id: category, label: categoryLabel, href: categoryHref },
      {
        id: "current",
        label: courseLabel,
      },
    ],
    badge: "OFFICIAL SAFe® CERTIFICATION COURSE",
    titleBefore: "AI-Empowered Leading ",
    titleHighlight: "SAFe®",
    titleAfter: " Certification Training",
    description:
      "Connect strategy with execution. Lead with agility. Future-proof your career with the SAFe® Agilist credential.",
    infoItems: [
      { id: "duration", icon: "clock", tone: "purple", label: "Duration", value: "2 Days" },
      { id: "format", icon: "monitor", tone: "orange", label: "Format", value: "Live Online" },
      { id: "learning", icon: "user", tone: "blue", label: "Learning", value: "Instructor-led" },
      {
        id: "credential",
        icon: "shield",
        tone: "teal",
        label: "Credential",
        value: "SAFe® Agilist",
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
    highlights: [
      "2-day Leading SAFe training designed for SAFe 6.0 Agilist certification preparation",
      "Covers the Scaled Agile Framework, SAFe principles, Lean-Agile mindset, and business agility",
      "Includes SAFe Agilist certification exam fee and SAFe Studio learning access",
      "Expert-led training by SAFe certified instructors",
    ],
    pricingCard: {
      image: "/images/course-detail/hero.jpg",
      imageAlt: "Professional reviewing analytics during live training",
      liveBadge: "LIVE, PRACTITIONER-LED TRAINING",
      feeLabel: "COURSE FEE",
      price: 35400,
      examFeeBadge: "Exam fee included",
      features: [
        {
          id: "workbook",
          icon: "book",
          tone: "purple",
          label: "Official course workbook and SAFe Studio access",
        },
        {
          id: "practice",
          icon: "users",
          tone: "orange",
          label: "Practice support and guided learning preparation",
        },
        {
          id: "pathway",
          icon: "shield",
          tone: "teal",
          label: "SAFe Agilist credential pathway",
        },
      ],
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
      partnerTitle: "Official SAFe® Partner",
      partnerDescription: "Delivered by experienced SAFe® Program Consultants.",
      partnerLogoAlt: "SAFe Provided by Scaled Agile",
    },
  };
}

export async function getCourseHighlightsData(): Promise<CourseHighlightsData> {
  return {
    badge: "AI-Empowered Leading SAFe® Certification",
    heading: "COURSE HIGHLIGHTS",
    items: [
      {
        id: "live-training",
        icon: "headset",
        text: "16 hours Live instructor-led training with certified SAFe® experts",
      },
      {
        id: "leading-safe",
        icon: "box",
        text: "2-day, 16-hour live instructor-led Leading SAFe training",
      },
      {
        id: "ai-prompting",
        icon: "compass",
        text: "Role-specific AI prompting for leadership, planning, and backlog decisions",
      },
      {
        id: "exam-prep",
        icon: "headphones",
        text: "Practice test, exam readiness guidance, and digital learning resources",
      },
      {
        id: "cert-steps",
        icon: "guide",
        text: "Clear guidance on exam attempts, credential renewal, and post-course certification steps",
      },
      {
        id: "audience",
        icon: "swap",
        text: "Suitable for leaders, managers, Scrum Masters, Product Owners, and Agile practitioners",
      },
    ],
    glance: {
      title: "SAFe Agilist Certification at a Glance",
      rows: [
        { id: "duration", label: "Course duration", value: "2 days / 16 hours" },
        { id: "certification", label: "Certification", value: "AI-Empowered SAFe Agilist" },
        { id: "exam-format", label: "Exam format", value: "45 questions / 90 minutes" },
        { id: "passing-score", label: "Passing score", value: "80%" },
        { id: "prerequisites", label: "Prerequisites", value: "None required" },
        { id: "renewal", label: "Credential renewal", value: "Yearly / 20 CEUs" },
      ],
      ctaLabel: "Download Curriculum",
      ctaHref: "#curriculum",
    },
  };
}

export async function getCourseBodyData(): Promise<CourseBodyData> {
  return {
    tabs: [
      { id: "tab-overview", label: "Overview", targetId: "overview" },
      { id: "tab-curriculum", label: "Course Curriculum", targetId: "curriculum" },
      { id: "tab-batches", label: "Schedule", targetId: "batches" },
      { id: "tab-certification", label: "About Certification", targetId: "about-certification" },
      { id: "tab-objectives", label: "Learning Objectives", targetId: "learning-objectives" },
      { id: "tab-exam", label: "Exam Guide", targetId: "exam-guide" },
      { id: "tab-faq", label: "FAQ", targetId: "faq" },
      {
        id: "tab-phone",
        label: "+91 73 38 38 6668",
        href: "tel:+917338386668",
      },
    ],
    overview: {
      badge: "Course Overview",
      title: "AI-Empowered SAFe Scrum Master Certification Course Overview",
      description:
        "This SAFe Scrum Master (SSM) Certificate provides professionals with the knowledge to lead agile teams in a corporate environment. Except for the traditional Scrum Master training, this training focuses on the application of Scrum in the Scaled Agile Framework that allows the individuals to lead team activities and facilitate PI planning as well as facilitate cross-team collaboration.",
      features: [
        { id: "f1", icon: "check", label: "Agile & Scrum Practices" },
        { id: "f2", icon: "check", label: "Agile Release Train (ART) Coordination" },
        { id: "f3", icon: "check", label: "SAFe Principles Application" },
        { id: "f4", icon: "check", label: "AI fundamentals specific to Scrum Masters" },
        { id: "f5", icon: "check", label: "Program Increment (PI) Planning" },
      ],
    },
    curriculum: {
      badge: "Course Curriculum",
      title: "AI-Empowered SAFe Scrum Master Certification Course Curriculum",
      downloadLabel: "Download Curriculum",
      downloadHref: "#curriculum-download",
      modules: [
        {
          id: "mod-1",
          title: "Module 1: Introducing Scaled Agile",
          content:
            "Explore SAFe foundations, Lean-Agile principles, and how leadership behaviors unlock business agility across teams and trains.",
        },
        {
          id: "mod-2",
          title: "Module 2: Understanding SAFe Principles",
          content:
            "Deep dive into the SAFe House of Lean, Agile Manifesto values, and the ten SAFe principles that guide decision-making.",
        },
        {
          id: "mod-3",
          title: "Module 3: Establishing Team and Technical Agility",
          content:
            "Learn built-in quality practices, ScrumXP and Kanban team patterns, and how cross-functional teams deliver increments.",
        },
        {
          id: "mod-4",
          title: "Module 4: Building Solutions with Agile Product Delivery",
          content:
            "Cover customer centricity, design thinking, continuous delivery pipelines, and release on demand with AI-assisted insights.",
        },
        {
          id: "mod-5",
          title: "Module 5: Exploring Lean Portfolio Management",
          content:
            "Connect strategy to funding, prioritize epics, and apply lean governance for predictable value stream outcomes.",
        },
        {
          id: "mod-6",
          title: "Module 6: Leading the Change with AI Empowerment",
          content:
            "Practice role-specific AI prompting for planning, facilitation, and backlog refinement while preparing for the SAFe Agilist exam.",
        },
      ],
    },
    aboutCertification: {
      badge: "About Certification",
      title: "About the SAFe Agilist Certification",
      items: [
        {
          id: "c1",
          title: "What is AI-empowered Leading SAFe training?",
          content:
            "Earn the globally recognized SAFe® Agilist credential after completing training and passing the exam. Learn how AI supports planning, prioritization, and delivery decisions.",
        },
        {
          id: "c2",
          title: "Who should take this certification?",
          content:
            "Ideal for leaders, managers, Scrum Masters, Product Owners, consultants, and Agile practitioners driving Lean-Agile change.",
        },
        {
          id: "c3",
          title: "What is included with enrollment?",
          content:
            "Exam fee and one-year SAFe Studio membership are included with the course registration, plus guided exam preparation support.",
        },
        {
          id: "c4",
          title: "How long is the credential valid?",
          content:
            "Credential renewal requires yearly membership and continuing education units (CEUs) to stay current with SAFe practices.",
        },
        {
          id: "c5",
          title: "What outcomes can I expect?",
          content:
            "Demonstrate ability to lead Lean-Agile transformations and align execution with business strategy across the enterprise.",
        },
      ],
    },
    objectives: {
      badge: "Learning Objectives",
      title: "What You Will Learn in SAFe Agilist Training",
      items: [
        {
          id: "o1",
          number: "01",
          icon: "lightbulb",
          title: "Lead with a Lean-Agile Mindset",
          description:
            "Apply SAFe values and principles to leadership, alignment, and organizational change.",
        },
        {
          id: "o2",
          number: "02",
          icon: "network",
          title: "Connect Strategy to Execution",
          description:
            "Understand how portfolios, value streams, Agile Release Trains, and teams work together.",
        },
        {
          id: "o3",
          number: "03",
          icon: "target",
          title: "Participate Effectively in PI Planning",
          description: "Align around objectives, dependencies, risks, capacity, and the flow of value.",
        },
        {
          id: "o4",
          number: "04",
          icon: "sparkles",
          title: "Improve Product Development Flow",
          description:
            "Use customer centricity, prioritization, DevOps, and continuous delivery practices.",
        },
        {
          id: "o5",
          number: "05",
          icon: "layers",
          title: "Apply AI Responsibly",
          description:
            "Use role-specific prompts to accelerate preparation and analysis while retaining human accountability.",
        },
        {
          id: "o6",
          number: "06",
          icon: "badge",
          title: "Guide Lean-Agile Change",
          description:
            "Communicate direction, enable decentralized decisions, and build a culture of continuous learning.",
        },
      ],
    },
    batches: {
      badge: "Batch Schedule",
      title: "RUNNING BATCHES",
      batches: [
        {
          id: "batch-1",
          timingBadge: "Afternoon",
          discountBadge: "46% OFF",
          dateRange: "Jul 00- Jul 00",
          timeRange: "IST 12:30 PM - 08:30 PM",
          modeLabel: "Online Classroom",
          batchTypeLabel: "Weekday Batch",
          trainerName: "Surya R Gandi",
          price: 30000,
          originalPrice: 40000,
          emiLabel: "As Low as Rs.0,000/month",
          downloadLabel: "Download Curriculum",
          downloadHref: "#curriculum-download",
          enrollLabel: "Enroll Now",
          enrollHref: "#enroll",
        },
        {
          id: "batch-2",
          timingBadge: "Afternoon",
          discountBadge: "46% OFF",
          dateRange: "Jul 00- Jul 00",
          timeRange: "IST 12:30 PM - 08:30 PM",
          modeLabel: "Online Classroom",
          batchTypeLabel: "Weekday Batch",
          trainerName: "Surya R Gandi",
          price: 30000,
          originalPrice: 40000,
          emiLabel: "As Low as Rs.0,000/month",
          downloadLabel: "Download Curriculum",
          downloadHref: "#curriculum-download",
          enrollLabel: "Enroll Now",
          enrollHref: "#enroll",
        },
      ],
    },
    examGuide: {
      badge: "Exam Guide",
      title: "Prepare for the SAFe Agilist Exam with Confidence",
      description:
        "Use this summary to plan your preparation, understand the exam structure, and avoid surprises after completing the course.",
      stats: [
        {
          id: "format",
          label: "FORMAT",
          value: "45 questions",
          hint: "90 minutes, 80% to pass",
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
          hint: "Use within the 30-day access window",
        },
        {
          id: "renewal",
          label: "RENEWAL",
          value: "Yearly",
          hint: "Minimum 20 CEUs",
        },
      ],
    },
    test: {
      title: "AI-Empowered SAFe Scrum Master Test",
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
    },
    faq: {
      badge: "Frequently Asked Questions",
      title: "Leading SAFe Agilist Certification FAQs",
      items: [
        {
          id: "faq-1",
          question: "Who should attend this SAFe Agilist training?",
          answer:
            "Leaders, managers, Scrum Masters, Product Owners, consultants, and practitioners who want to lead Lean-Agile change with SAFe.",
        },
        {
          id: "faq-2",
          question: "Is the exam fee included in the course price?",
          answer:
            "Yes. The SAFe Agilist exam fee and one-year SAFe Studio access are included with your enrollment.",
        },
        {
          id: "faq-3",
          question: "Are there any prerequisites?",
          answer:
            "No formal prerequisites are required. Familiarity with Agile concepts is helpful but not mandatory.",
        },
        {
          id: "faq-4",
          question: "How long is the certification valid?",
          answer:
            "The credential is valid for one year and can be renewed annually with membership and continuing education units.",
        },
        {
          id: "faq-5",
          question: "Do you offer weekend and weekday batches?",
          answer:
            "Yes. We run both weekend and weekday live online and classroom batches. Check Running Batches for upcoming dates.",
        },
      ],
    },
    certificate: {
      image: "/images/course-detail/certificate.png",
      imageAlt: "Certified SAFe 6 Agilist certificate preview",
      ctaLabel: "Shareable on LinkedIn",
      shareTitle: "Certified SAFe 6 Agilist",
      shareMessage:
        "Proud to share my Certified SAFe® 6 Agilist credential from Empiric Lab! Excited to apply Lean-Agile leadership and AI-empowered practices. #SAFe #Agile #Leadership",
    },
    inquiryForm: {
      title: "Request More Information",
      subtitle:
        "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore.",
      firstNameLabel: "First name",
      firstNamePlaceholder: "Name",
      lastNameLabel: "Last name",
      lastNamePlaceholder: "Lastname",
      emailLabel: "E-mail",
      emailPlaceholder: "yourmail@gmail.com",
      phoneLabel: "Phone",
      phonePlaceholder: "(555) 000-0000",
      countryCode: "+1",
      messageLabel: "Message",
      messagePlaceholder: "Your message",
      termsPrefix: "By Signing up, you agree to our ",
      termsLabel: "Terms & Conditions",
      termsHref: "/terms-conditions",
      privacyConnector: " and our ",
      privacyLabel: "Privacy and Policy",
      privacyHref: "/privacy-policy",
      submitLabel: "Talk to advisor",
    },
    batchSummary: {
      timingBadge: "Afternoon",
      discountBadge: "46% OFF",
      dateRange: "Jul 00- Jul 00",
      timeRange: "12:30PM - 08:30 IST",
      modeLabel: "Online Classroom",
      batchTypeLabel: "Weekday Batch",
      instructorName: "Rituraaj",
      price: 30000,
      originalPrice: 40000,
      emiLabel: "As Low as Rs.0,000/month",
      enrollLabel: "Enroll Now",
      enrollHref: "#enroll",
      viewDatesLabel: "View all Schedules",
      viewDatesHref: "#batches",
    },
  };
}

export async function getCourseNextStepCtaData(): Promise<CourseNextStepCtaData> {
  return {
    eyebrow: "TAKE THE NEXT STEP",
    titleBefore: "Ready to Prepare for Your ",
    titleHighlight: "SAFe Agilist",
    titleAfter: " Certification?",
    description:
      "Explore upcoming live batches or speak with a course advisor to find the right schedule for your goals.",
    primaryCta: { label: "View Upcoming Batch", href: "#batches" },
    secondaryCta: { label: "View all Schedules", href: "#batches" },
    image: "/images/course-detail/cta-person-original.png",
    imageAlt: "Course advisor ready to help you enroll",
  };
}
