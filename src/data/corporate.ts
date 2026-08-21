/**
 * Corporate training page content.
 *
 * Every getter is `async` so each can be swapped for a real API call later
 * without changing the section components that consume them.
 */
import type {
  CorporateBuiltAroundData,
  CorporateHeroData,
  CorporatePageData,
  CorporateProcessData,
  CorporateProgramsData,
  CorporateStat,
  CorporateTrustItem,
  CorporateWhyChooseUsData,
} from "@/types/corporate";

export async function getCorporateHeroData(): Promise<CorporateHeroData> {
  return {
    eyebrow: "Corporate Training Solutions",
    headingLine1: "Upskill Your Teams.",
    headingLine2: "Drive Business Success.",
    subtext:
      "Customized training solutions that build deep capabilities, boost organizational performance, and accelerate growth at scale.",
    badges: [
      {
        id: "experts",
        label: "Industry Experts",
        icon: "/images/corporate/hero/icon-experts.svg",
      },
      {
        id: "plans",
        label: "Customized Plans",
        icon: "/images/corporate/hero/icon-plans.svg",
      },
      {
        id: "roi",
        label: "ROI Focused",
        icon: "/images/corporate/hero/icon-roi.svg",
      },
    ],
    primaryCta: {
      label: "Request a Corporate Plan",
      href: "#drop-query",
      icon: "/images/corporate/hero/icon-arrow.svg",
    },
    secondaryCta: {
      label: "Explore Training Programs",
      href: "#programs",
      icon: "/images/corporate/hero/icon-arrow.svg",
    },
    audienceHeading: "BEST FIT FOR",
    audienceHeadingIcon: "/images/corporate/hero/icon-star.svg",
    audiences: [
      {
        id: "enterprises",
        title: "Enterprises",
        description:
          "Drive agile transformation and build future-ready teams across global operations.",
        icon: "/images/corporate/hero/icon-enterprises.svg",
        accent: true,
      },
      {
        id: "departments",
        title: "Departments",
        description:
          "Role-based training to enhance specific team performance and technical synergy.",
        icon: "/images/corporate/hero/icon-departments.svg",
      },
      {
        id: "leaders",
        title: "Leaders & Managers",
        description:
          "Develop leadership, strategic thinking, and coaching skills for high-impact growth.",
        icon: "/images/corporate/hero/icon-leaders.svg",
      },
    ],
    backgroundImage: "/images/corporate/hero/hero-bg.png",
  };
}

export async function getCorporateStats(): Promise<CorporateStat[]> {
  return [
    { id: "orgs", value: "500+", label: "Organizations" },
    { id: "trainers", value: "200+", label: "Expert Trainers" },
    { id: "programs", value: "300+", label: "Custom Programs" },
    { id: "countries", value: "25+", label: "Countries" },
    { id: "satisfaction", value: "98%", label: "Client Satisfaction" },
  ];
}

export async function getCorporateWhyChooseUsData(): Promise<CorporateWhyChooseUsData> {
  return {
    eyebrow: "Our Competitive Edge",
    heading: "Why Empiric Management Solutions",
    description:
      "We go beyond traditional training to deliver immersive, high-impact learning experiences that drive real behavioral change and business outcomes.",
    cards: [
      {
        id: "experiential",
        title: "Experiential & Game-Based",
        description:
          "We believe in learning by doing. Our game-based and activity-driven methods make complex concepts engaging, practical, and highly memorable for your workforce.",
        icon: "/images/corporate/why/icon-game.svg",
        watermark: "/images/corporate/why/watermark-bulb.svg",
      },
      {
        id: "experts",
        title: "Industry Expert Trainers",
        description:
          "Our trainers are seasoned practitioners with decades of real-world leadership in Project Management and Agile. We bring boardroom insights into the classroom.",
        icon: "/images/corporate/why/icon-expert.svg",
        watermark: "/images/corporate/why/watermark-award.svg",
      },
      {
        id: "partnership",
        title: "Collaborative Partnership",
        description:
          "We work as an extension of your HR and L&D teams. Each workshop is co-created to align with your specific tech stack, culture, and business objectives.",
        icon: "/images/corporate/why/icon-handshake.svg",
        watermark: "/images/corporate/why/watermark-star.svg",
      },
    ],
    promise: {
      label: "Our Core Promise",
      quote:
        "Practical Learning. Expert Guidance. Measurable Impact. Empower your teams to perform, adapt and lead in a rapidly changing world.",
      icon: "/images/corporate/why/icon-promise.svg",
      trendIcon: "/images/corporate/why/icon-trend.svg",
    },
    backgroundImage: "/images/corporate/why/bg-pattern.jpg",
  };
}

export async function getCorporateTrustBar(): Promise<CorporateTrustItem[]> {
  return [
    {
      id: "network",
      label: "Global Partner Network",
      icon: "/images/corporate/trust/icon-network.svg",
    },
    {
      id: "certified",
      label: "Certified Excellence",
      icon: "/images/corporate/trust/icon-certified.svg",
    },
    {
      id: "hybrid",
      label: "Hybrid Delivery Models",
      icon: "/images/corporate/trust/icon-hybrid.svg",
    },
    {
      id: "roi",
      label: "Proven ROI Framework",
      icon: "/images/corporate/trust/icon-roi.svg",
    },
  ];
}

export async function getCorporateBuiltAroundData(): Promise<CorporateBuiltAroundData> {
  return {
    heading: "Corporate Training Built Around",
    headingAccent: "Your Business",
    description:
      "We don't do \"off-the-shelf.\" We build customized, scalable learning pathways that solve your organization's unique challenges.",
    advantage: {
      title: "The Empiric Advantage",
      titleIcon: "/images/corporate/advantage/icon-shield.svg",
      decorImage: "/images/corporate/advantage/decor-building.svg",
      checkIcon: "/images/corporate/advantage/icon-check.svg",
      items: [
        {
          id: "focus",
          title: "100% Corporate Focus",
          description:
            "Dedicated exclusively to institutional training excellence.",
        },
        {
          id: "practitioner",
          title: "Practitioner-Led Delivery",
          description:
            "Learn from professionals who are currently leading in the field.",
        },
        {
          id: "customization",
          title: "Deep Customization",
          description:
            "Content tailored to your tools, data, and industry standards.",
        },
        {
          id: "scale",
          title: "Seamless Scalability",
          description:
            "Consistent quality whether training 10 or 1,000 employees.",
        },
      ],
      ctaLabel: "Book a Demo Call",
      ctaHref: "#drop-query",
      ctaIcon: "/images/corporate/advantage/icon-calendar.svg",
    },
    highlights: [
      {
        id: "aligned",
        title: "Business-Aligned",
        description: "Direct ROI through problem-solving training",
        icon: "/images/corporate/advantage/icon-aligned.svg",
        tone: "blue",
      },
      {
        id: "tech",
        title: "Tech Customized",
        description: "Tailored to your specific enterprise tech stack",
        icon: "/images/corporate/advantage/icon-tech.svg",
        tone: "orange",
      },
    ],
    faqHeading: "Common",
    faqHeadingAccent: "Questions",
    faqs: [
      {
        id: "pricing",
        question: "Pricing models for corporate plans?",
        answer:
          "We offer cohort-based pricing, annual learning retainers, and enterprise volume plans. After a short discovery call, we share a transparent proposal aligned to headcount, delivery mode, and customization depth — with no hidden trainers or platform fees.",
        icon: "/images/corporate/faq/icon-pricing.svg",
      },
      {
        id: "customization",
        question: "Degree of content customization?",
        answer:
          "Every program is co-designed with your L&D stakeholders so content maps to your tools, workflows, and competency frameworks — from light branding to fully bespoke case studies and assessments.",
        icon: "/images/corporate/faq/icon-custom.svg",
      },
      {
        id: "lead-times",
        question: "Mobilization and lead times?",
        answer:
          "Typical corporate engagements mobilize within 2–4 weeks depending on cohort size, delivery mode, and customization depth. Rush kick-offs are available for priority transformation programs.",
        icon: "/images/corporate/faq/icon-time.svg",
      },
      {
        id: "modes",
        question: "Classroom, live online, or hybrid?",
        answer:
          "All three. We deliver on-site workshops, instructor-led virtual cohorts, and hybrid rollouts with recorded reinforcement. Your L&D team chooses the blend that fits geography and calendar constraints.",
        icon: "/images/corporate/trust/icon-hybrid.svg",
      },
    ],
  };
}

export async function getCorporateProgramsData(): Promise<CorporateProgramsData> {
  return {
    eyebrow: "Capability areas",
    heading: "Training programs built for modern enterprises",
    description:
      "From project leadership to SAP and scaling agile — we design role-based journeys that move the needle on delivery, quality, and team performance.",
    programs: [
      {
        id: "project",
        title: "Project & Program Management",
        description:
          "PMP®, CAPM®, and delivery excellence for PMs, PMOs, and transformation offices.",
        topics: [
          "PMP / CAPM prep",
          "PMO playbooks",
          "Risk & stakeholder mastery",
        ],
      },
      {
        id: "agile",
        title: "Agile & SAFe Transformation",
        description:
          "Scrum, Kanban, and SAFe 6.0 enablement for ARTs, product owners, and leaders.",
        topics: ["Scrum / PSM", "SAFe for Teams", "PI Planning Labs"],
      },
      {
        id: "sap",
        title: "SAP & Digital Core Upskilling",
        description:
          "Role-based SAP capability building for functional, integration, and AI-ready teams.",
        topics: [
          "SAP functional tracks",
          "SAP Integration Suite",
          "Business AI readiness",
        ],
      },
      {
        id: "leadership",
        title: "Leadership & Soft Skills",
        description:
          "Manager enablement, coaching, communication, and change leadership at scale.",
        topics: ["People leadership", "Change adoption", "Executive presence"],
      },
      {
        id: "quality",
        title: "Quality & Business Analysis",
        description:
          "CBAP®, testing, and analysis skills that tighten requirements-to-delivery loops.",
        topics: [
          "Business Analysis",
          "Quality Engineering",
          "Requirements workshops",
        ],
      },
      {
        id: "custom",
        title: "Bespoke Corporate Academies",
        description:
          "Multi-cohort academies with assessments, certification pathways, and ROI dashboards.",
        topics: ["Competency maps", "Assessments", "Manager scorecards"],
      },
    ],
  };
}

export async function getCorporateProcessData(): Promise<CorporateProcessData> {
  return {
    eyebrow: "How we engage",
    heading: "A clear path from discovery to measurable impact",
    description:
      "We keep corporate rollouts simple, transparent, and accountable — so L&D and business sponsors stay aligned at every stage.",
    steps: [
      {
        id: "discover",
        number: "01",
        title: "Discover",
        description:
          "Align on roles, outcomes, constraints, and success metrics with your stakeholders.",
      },
      {
        id: "design",
        number: "02",
        title: "Design",
        description:
          "Co-create curriculum, delivery mode, assessments, and a rollout calendar that fits.",
      },
      {
        id: "deliver",
        number: "03",
        title: "Deliver",
        description:
          "Practitioner-led sessions — classroom, live online, or hybrid — with engagement tracking.",
      },
      {
        id: "measure",
        number: "04",
        title: "Measure",
        description:
          "Share completion, feedback, and capability signals so you can prove learning ROI.",
      },
    ],
  };
}

export async function getCorporatePageData(): Promise<CorporatePageData> {
  const [hero, stats, whyChooseUs, trustBar, builtAround, programs, process] =
    await Promise.all([
      getCorporateHeroData(),
      getCorporateStats(),
      getCorporateWhyChooseUsData(),
      getCorporateTrustBar(),
      getCorporateBuiltAroundData(),
      getCorporateProgramsData(),
      getCorporateProcessData(),
    ]);

  return { hero, stats, whyChooseUs, trustBar, builtAround, programs, process };
}
