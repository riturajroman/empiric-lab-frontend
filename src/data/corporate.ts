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
      label: "Download Brochure",
      href: "#",
      icon: "/images/corporate/hero/icon-download.svg",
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
          "We work as an extension of your HR and L&D teams. Every workshop is co-created to align with your specific tech stack, culture, and business objectives.",
        icon: "/images/corporate/why/icon-handshake.svg",
        watermark: "/images/corporate/why/watermark-star.svg",
      },
    ],
    promise: {
      label: "Our Core Promise",
      quote:
        "Practical Learning. Expert Guidance. Measurable Impact. Empowering your teams to perform, adapt and lead in a rapidly changing world.",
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
      'We don\'t do "off-the-shelf." We build customized, scalable learning pathways that solve your organization\'s unique challenges.',
    advantage: {
      title: "The Empiric Advantage",
      titleIcon: "/images/corporate/advantage/icon-shield.svg",
      decorImage: "/images/corporate/advantage/decor-building.svg",
      checkIcon: "/images/corporate/advantage/icon-check.svg",
      items: [
        {
          id: "focus",
          title: "100% Corporate Focus",
          description: "Dedicated exclusively to institutional training excellence.",
        },
        {
          id: "practitioner",
          title: "Practitioner-Led Delivery",
          description: "Learn from professionals who are currently leading in the field.",
        },
        {
          id: "customization",
          title: "Deep Customization",
          description: "Content tailored to your tools, data, and industry standards.",
        },
        {
          id: "scale",
          title: "Seamless Scalability",
          description: "Consistent quality whether training 10 or 1,000 employees.",
        },
      ],
      ctaLabel: "Book a Strategy Session",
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
          "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has beeLorem Ipsum is simply dummy text of the printing and typesetting industry.",
        icon: "/images/corporate/faq/icon-pricing.svg",
      },
      {
        id: "customization",
        question: "Degree of content customization?",
        answer:
          "Every program is co-designed with your L&D stakeholders so content maps to your tools, workflows, and competency frameworks.",
        icon: "/images/corporate/faq/icon-custom.svg",
      },
      {
        id: "lead-times",
        question: "Mobilization and lead times?",
        answer:
          "Typical corporate engagements mobilize within 2–4 weeks depending on cohort size, delivery mode, and customization depth.",
        icon: "/images/corporate/faq/icon-time.svg",
      },
    ],
  };
}

export async function getCorporatePageData(): Promise<CorporatePageData> {
  const [hero, stats, whyChooseUs, trustBar, builtAround] = await Promise.all([
    getCorporateHeroData(),
    getCorporateStats(),
    getCorporateWhyChooseUsData(),
    getCorporateTrustBar(),
    getCorporateBuiltAroundData(),
  ]);

  return { hero, stats, whyChooseUs, trustBar, builtAround };
}
