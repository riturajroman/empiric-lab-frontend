/**
 * Consulting page content (Figma: yp8TV366WtOq525CYBVYEX / node 0:73).
 * Async getters so each section can later swap to a backend API.
 */
import type {
  ConsultingDiagramSectionData,
  ConsultingFrameworkData,
  ConsultingHeroData,
  ConsultingOutcomesData,
  ConsultingPageData,
  ConsultingServiceCardsData,
  ConsultingServicesTilesData,
  ConsultingValuePropositionData,
  ConsultingWorkshopData,
} from "@/types/consulting";

export async function getConsultingHeroData(): Promise<ConsultingHeroData> {
  return {
    eyebrow: "THE FUTURE OF SAP",
    heading: "Reinvent SAP transformation with Business AI, intelligent integration, and scaled agile delivery.",
    subtext:
      "Unlock exponential value from SAP Business AI, modernize legacy architectures with SAP Integration Suite, and accelerate enterprise outcomes with SAFe 6.0 transformation strategies.",
    primaryCta: {
      label: "Book a Digital Transformation Workshop",
      href: "#workshop",
    },
    secondaryCta: {
      label: "Explore Methodology",
      href: "#methodology",
    },
    image: "/images/consulting/hero/hero-image.jpg",
    stat: {
      label: "Efficiency Gains",
      value: "40%",
      icon: "/images/consulting/hero/icon-bolt.svg",
    },
  };
}

export async function getConsultingValuePropositionData(): Promise<ConsultingValuePropositionData> {
  return {
    heading: "Executive Value Proposition",
    description:
      "Modern SAP programs must deliver more than technical upgrades. They must simplify the digital core, connect enterprise data and applications, embed intelligence into business processes, and enable teams to adapt continuously as priorities evolve. Our consulting model connects strategy to execution, ensuring SAP investments translate into real operational and financial outcomes.",
  };
}

export async function getConsultingServicesTilesData(): Promise<ConsultingServicesTilesData> {
  return {
    heading: "Core Transformation Services",
    tiles: [
      {
        id: "ai-advisory",
        title: "SAP Business AI Advisory",
        icon: "/images/consulting/services/icon-ai.svg",
        items: [
          "Identify high-impact AI use cases",
          "BTP & Joule roadmap development",
          "Governance & Ethical AI frameworks",
        ],
      },
      {
        id: "integration",
        title: "Integration Modernization",
        icon: "/images/consulting/services/icon-code.svg",
        items: [
          "SAP Integration Suite Migration & iFlow optimization",
          "Event-driven architecture (EDA)",
          "API Management & Clean Core",
        ],
      },
      {
        id: "safe",
        title: "SAFe Agile Transformation",
        icon: "/images/consulting/services/icon-people.svg",
        items: [
          "Value Stream Mapping (VSM)",
          "PI Planning & Agile Release Trains",
          "Lean Portfolio Management (LPM)",
        ],
      },
    ],
  };
}

export async function getConsultingMethodologyData(): Promise<ConsultingDiagramSectionData> {
  return {
    image: "/images/consulting/diagrams/methodology-new.png",
    imageAlt:
      "SAP consulting methodology — Business AI advisory, SAP Integration Suite modernization, and SAFe agile consulting",
    isPlaceholder: true,
  };
}

export async function getConsultingArchitectureData(): Promise<ConsultingDiagramSectionData> {
  return {
    image: "/images/consulting/diagrams/joule-new.png",
    imageAlt:
      "JOULE SAP Business AI architecture with Business Data Cloud, Databricks, and SAP BTP",
  };
}

export async function getConsultingOutcomesData(): Promise<ConsultingOutcomesData> {
  return {
    eyebrow: "STRATEGIC IMPACT",
    heading: "Business Outcomes to Highlight",
    cards: [
      {
        id: "productivity",
        title: "AI-enabled productivity",
        description:
          "Use SAP Business AI and process intelligence to reduce manual work and improve decision quality across your entire enterprise architecture.",
        icon: "/images/consulting/outcomes/icon-bolt.svg",
        variant: "productivity",
        metric: "80%",
        metricLabel: "Manual Reduction",
      },
      {
        id: "modernization",
        title: "Clean-core modernization",
        description:
          "Keep SAP systems standardized while innovating through SAP BTP, APIs, events, and extensions.",
        icon: "/images/consulting/outcomes/icon-layers.svg",
        variant: "modernization",
      },
      {
        id: "resilience",
        title: "Integration resilience",
        description:
          "Improve reliability, observability, security, and reuse across enterprise integration landscapes.",
        icon: "/images/consulting/outcomes/icon-network.svg",
        variant: "resilience",
        tags: ["99.9% Uptime", "Secured"],
      },
      {
        id: "predictability",
        title: "Delivery Predictability",
        description:
          "Use SAFe Agile planning and governance to align business priorities, architecture, and execution.",
        icon: "/images/consulting/outcomes/icon-rocket.svg",
        variant: "predictability",
        progressLabel: "Velocity Score",
        progressValue: "A+ Precision",
        progressPercent: 75,
      },
    ],
  };
}

export async function getConsultingServiceCardsData(): Promise<ConsultingServiceCardsData> {
  return {
    heading: "Core Transformation Services",
    description:
      "Expert advisory and technical execution to accelerate your enterprise modernization journey.",
    cards: [
      {
        id: "ai-advisory",
        title: "SAP Business AI Advisory",
        icon: "/images/consulting/services/detail-ai.svg",
        items: [
          "Identify high-impact AI use cases",
          "BTP & Joule roadmap development",
          "Governance & Ethical AI frameworks",
        ],
        ctaLabel: "Learn More",
        ctaHref: "#workshop",
        accent: "blue",
      },
      {
        id: "integration",
        title: "Integration Modernization",
        icon: "/images/consulting/services/detail-integration.svg",
        items: [
          "SAP Integration Suite Migration & IFlow optimization",
          "Event-driven architecture (EDA)",
          "API Management & Clean Core",
        ],
        ctaLabel: "Explore Technical Specs",
        ctaHref: "#workshop",
        accent: "orange",
      },
      {
        id: "safe",
        title: "SAFe Agile Transformation",
        icon: "/images/consulting/services/detail-safe.svg",
        items: [
          "Value Stream Mapping (VSM)",
          "PI Planning & Agile Release Trains",
          "Lean Portfolio Management (LPM)",
        ],
        ctaLabel: "View Case Studies",
        ctaHref: "#workshop",
        accent: "blue",
      },
    ],
  };
}

export async function getConsultingFrameworkData(): Promise<ConsultingFrameworkData> {
  return {
    heading: "The Empiric Framework",
    description: "A structured path to enterprise agility and intelligent automation.",
    stages: [
      {
        id: "discover",
        stage: "STAGE 01",
        number: "01",
        title: "Discover",
        description: "Assess technical debt, integration landscape, and AI opportunities.",
        icon: "/images/consulting/framework/icon-discover.svg",
        iconBg: "#003FE1",
        progress: 25,
      },
      {
        id: "design",
        stage: "STAGE 02",
        number: "02",
        title: "Design",
        description: "Blueprint clean core patterns and agile value streams.",
        icon: "/images/consulting/framework/icon-design.svg",
        iconBg: "#2F5BFF",
        progress: 50,
      },
      {
        id: "deliver",
        stage: "STAGE 03",
        number: "03",
        title: "Deliver",
        description: "Execute transformation through PI planning and SAP Integration Suite modernization.",
        icon: "/images/consulting/framework/icon-deliver.svg",
        iconBg: "#4C3BFF",
        progress: 75,
      },
      {
        id: "scale",
        stage: "STAGE 04",
        number: "04",
        title: "Scale",
        description: "Institutionalize AI-driven ops and continuous delivery cycles.",
        icon: "/images/consulting/framework/icon-scale.svg",
        iconBg: "#2F5BFF",
        progress: 100,
      },
    ],
  };
}

export async function getConsultingWorkshopData(): Promise<ConsultingWorkshopData> {
  return {
    heading: "Start with a focused SAP transformation workshop.",
    description:
      "Identify your highest-value opportunities and build a concrete roadmap for AI integration and agile delivery.",
    image: "/images/consulting/workshop/portrait1.png",
    actions: [
      {
        id: "discovery",
        title: "Schedule Discovery",
        description: "30-min strategy session",
        icon: "/images/consulting/workshop/icon-calendar.svg",
        href: "#workshop",
        variant: "primary",
      },
      {
        id: "integration",
        title: "Assess Integration",
        description: "SAP Integration Suite Readiness Audit",
        icon: "/images/consulting/workshop/icon-chart.svg",
        href: "#workshop",
        variant: "secondary",
      },
      {
        id: "roadmap",
        title: "Build AI Roadmap",
        description: "Value-use case workshop",
        icon: "/images/consulting/workshop/icon-rocket.svg",
        href: "#workshop",
        variant: "secondary",
      },
    ],
  };
}

export async function getConsultingPageData(): Promise<ConsultingPageData> {
  const [
    hero,
    valueProposition,
    servicesTiles,
    methodology,
    architecture,
    outcomes,
    serviceCards,
    framework,
    workshop,
  ] = await Promise.all([
    getConsultingHeroData(),
    getConsultingValuePropositionData(),
    getConsultingServicesTilesData(),
    getConsultingMethodologyData(),
    getConsultingArchitectureData(),
    getConsultingOutcomesData(),
    getConsultingServiceCardsData(),
    getConsultingFrameworkData(),
    getConsultingWorkshopData(),
  ]);

  return {
    hero,
    valueProposition,
    servicesTiles,
    methodology,
    architecture,
    outcomes,
    serviceCards,
    framework,
    workshop,
  };
}
