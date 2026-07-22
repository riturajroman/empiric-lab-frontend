/**
 * Homepage content.
 *
 * Every getter here is `async` and returns a `Promise` on purpose: today the
 * data is static, but each function is meant to be swapped out for a real
 * network call (e.g. `fetch('/api/...')`) once the backend endpoints exist,
 * without needing to change any of the section components that consume them.
 */
import type {
  ClientLogo,
  Course,
  CourseCategory,
  Expert,
  FooterData,
  HeroData,
  NavDropdown,
  NavLink,
  StatItem,
  TestimonialsData,
  TeamMember,
  TrainingPartner,
  WhoWeAreData,
} from "@/types/home";

export async function getNavLinks(): Promise<NavLink[]> {
  return [
    { id: "home", label: "Home", href: "/" },
    { id: "corporate-training", label: "Corporate Training", href: "/corporate-training" },
    { id: "consulting", label: "Consulting", href: "/consulting" },
    { id: "blog", label: "Blog", href: "/blog" },
  ];
}

export async function getNavDropdowns(): Promise<NavDropdown[]> {
  return [
    {
      id: "courses",
      label: "Courses",
      items: [
        { id: "agile", label: "Agile", href: "/agile" },
        { id: "scrum", label: "Scrum", href: "/scrum" },
        { id: "safe", label: "SAFe®", href: "/safe" },
        { id: "devops", label: "DevOps", href: "/devops" },
        { id: "project-management", label: "Project Management", href: "/project-management" },
        { id: "cloud", label: "Cloud", href: "/cloud" },
      ],
    },
    {
      id: "resources",
      label: "Resources",
      items: [
        { id: "reference-books", label: "Reference Books", href: "/resources/reference-books" },
        { id: "interview-questions", label: "Interview Questions", href: "/resources/interview-questions" },
        { id: "webinars", label: "Webinars", href: "/resources/webinars" },
        { id: "practice-exams", label: "Practice Exams", href: "/resources/practice-exams" },
        { id: "placements", label: "Placements", href: "/resources/placements" },
        { id: "meetups", label: "Meetups", href: "/resources/meetups" },
        { id: "workshops", label: "Workshops", href: "/resources/workshops" },
        { id: "conferences", label: "Conferences", href: "/resources/conferences" },
      ],
    },
  ];
}

export async function getHeroData(): Promise<HeroData> {
  return {
    eyebrow: "Your Trusted Global Learning Partner",
    heading: "The only way to win is to learn faster than anyone else",
    subtext:
      "Knowledge is the foundation of your future, and skills will elevate you to greater heights.",
    ctaLabel: "Explore Our Courses",
    ctaHref: "/safe",
    trustedAvatars: [
      "/images/hero/avatar-1.jpg",
      "/images/hero/avatar-2.jpg",
      "/images/hero/avatar-3.jpg",
      "/images/hero/avatar-4.jpg",
    ],
    trustedLabel: "Trusted by 3k+ Students Globally",
    stats: [
      { id: "success-rate", icon: "/images/hero/icon-medal.svg", value: "100%", label: "Success rate" },
      { id: "careers", icon: "/images/hero/icon-bag.svg", value: "4,00,000+", label: "Careers advanced" },
      { id: "hiring-partners", icon: "/images/hero/icon-people.svg", value: "1,000 +", label: "Hiring partners" },
      { id: "average-hike", icon: "/images/hero/icon-graph.svg", value: "45 %", label: "Average Hike" },
    ],
  };
}

export async function getClientLogos(): Promise<ClientLogo[]> {
  return [
    { id: "deloitte", name: "Deloitte", src: "/images/logos/deloitte.png" },
    { id: "mercedes-benz", name: "Mercedes-Benz", src: "/images/logos/mercedes.png" },
    { id: "cognizant", name: "Cognizant", src: "/images/logos/cognizant.png" },
    { id: "tcs", name: "Tata Consultancy Services", src: "/images/logos/tcs.png" },
  ];
}

export async function getWhoWeAreData(): Promise<WhoWeAreData> {
  return {
    eyebrow: "About Us",
    heading: "Who Are We ?",
    description:
      "Become a part of our passionate educator community and share your expertise with learners worldwide. As an instructor, you’ll create engaging courses, guide students, and help shape their personal and professional success",
    features: [
      { id: "flexible-hours", label: "Flexible Teaching Hours" },
      { id: "work-remotely", label: "Work Remotely" },
      { id: "global-learners", label: "Access to Global Learners" },
      { id: "compensation", label: "Competitive Compensation" },
    ],
    ctaLabel: "Join Now",
    ctaHref: "/become-an-instructor",
    perks: [
      { id: "best-mentors", icon: "/images/whoweare/icon-people.svg", title: "BEST", subtitle: "Mentors" },
      { id: "video-lessons", icon: "/images/whoweare/icon-video-1.svg", title: "VIDEO", subtitle: "Lessons" },
    ],
    images: {
      // Top-right overlapping portrait (white border)
      primary: "/images/whoweare/photo-3.png",
      // Bottom-left base portrait
      secondary: "/images/whoweare/photo-2.png",
    },
  };
}

export async function getStats(): Promise<StatItem[]> {
  return [
    { id: "people-trained", icon: "/images/stats/icon-people-star.svg", value: "5000+", label: "Number of people trained", variant: "outline" },
    { id: "countries", icon: "/images/stats/icon-flag.svg", value: "20+", label: "Countries Covered", variant: "outline" },
    { id: "pass-rate", icon: "/images/stats/icon-certificate.svg", value: "99%", label: "Certification pass rate", variant: "solid" },
    { id: "experience", icon: "/images/stats/icon-bag.svg", value: "23+", label: "Year of experience", variant: "solid" },
  ];
}

export async function getCourseCategories(): Promise<CourseCategory[]> {
  return [
    { id: "all", label: "All Courses" },
    { id: "agile", label: "Agile" },
    { id: "scrum", label: "Scrum" },
    { id: "safe", label: "SAFe®" },
    { id: "devops", label: "DevOps" },
    { id: "project-management", label: "Project Management" },
    { id: "cloud", label: "Cloud" },
  ];
}

export async function getCourses(): Promise<Course[]> {
  const { getCategoryCourses, getCourseCategorySlugs } = await import("@/data/category");
  const categories = await getCourseCategorySlugs();
  const nested = await Promise.all(categories.map((c) => getCategoryCourses(c)));
  return nested.flat();
}

/** One record powers both the card and the detail modal */
export async function getTeamMembers(): Promise<TeamMember[]> {
  return [
    {
      id: "team-1",
      name: "Cristina Shuval",
      photo: "/images/team/photo-cutout.png",
      currentRole: "Project Managment",
      qualification: "PMP, CSM, MBA",
      experience: "12 Years",
      linkedInUrl: "https://www.linkedin.com/",
      about:
        "Cristina leads delivery programs across global teams, helping organisations adopt modern project practices and ship outcomes with clarity and pace.",
      expertise: [
        "Project Portfolio Management",
        "Agile Methodologies",
        "Stakeholder Management",
        "SDLC",
        "Risk Management",
      ],
      workedWithLabel: "He has worked with",
      companies: [
        { id: "deloitte", name: "Deloitte", logo: "/images/logos/deloitte.png" },
        { id: "tcs", name: "TCS", logo: "/images/logos/tcs.png" },
        { id: "cognizant", name: "Cognizant", logo: "/images/logos/cognizant.png" },
      ],
    },
    {
      id: "team-2",
      name: "Michael Carter",
      photo: "/images/team/photo-cutout.png",
      currentRole: "Agile Coach",
      qualification: "ICP-ACC, CSP-SM",
      experience: "15 Years",
      linkedInUrl: "https://www.linkedin.com/",
      about:
        "Michael coaches leadership and delivery teams on Agile ways of working, focusing on sustainable flow, team health, and measurable improvement.",
      expertise: [
        "Agile Coaching",
        "Scrum",
        "Kanban",
        "Team Facilitation",
        "Change Management",
      ],
      workedWithLabel: "He has worked with",
      companies: [
        { id: "mercedes", name: "Mercedes-Benz", logo: "/images/logos/mercedes.png" },
        { id: "deloitte", name: "Deloitte", logo: "/images/logos/deloitte.png" },
      ],
    },
    {
      id: "team-3",
      name: "Amara Singh",
      photo: "/images/team/photo-cutout.png",
      currentRole: "Scrum Master",
      qualification: "CSM, CSPO",
      experience: "9 Years",
      linkedInUrl: "https://www.linkedin.com/",
      about:
        "Amara enables cross-functional squads to deliver iteratively, remove blockers early, and keep product outcomes aligned with business goals.",
      expertise: [
        "Scrum",
        "Sprint Planning",
        "Retrospectives",
        "Servant Leadership",
        "Jira",
      ],
      workedWithLabel: "He has worked with",
      companies: [
        { id: "tcs", name: "TCS", logo: "/images/logos/tcs.png" },
        { id: "cognizant", name: "Cognizant", logo: "/images/logos/cognizant.png" },
        { id: "mercedes", name: "Mercedes-Benz", logo: "/images/logos/mercedes.png" },
      ],
    },
    {
      id: "team-4",
      name: "Daniel Osei",
      photo: "/images/team/photo-cutout.png",
      currentRole: "Program Manager",
      qualification: "PgMP, SAFe SPC",
      experience: "18 Years",
      linkedInUrl: "https://www.linkedin.com/",
      about:
        "Daniel coordinates multi-team programs, aligning roadmaps, governance, and delivery so complex initiatives stay on track from kickoff to release.",
      expertise: [
        "Program Management",
        "SAFe",
        "Governance",
        "Release Train",
        "Cross-team Coordination",
      ],
      workedWithLabel: "He has worked with",
      companies: [
        { id: "cognizant", name: "Cognizant", logo: "/images/logos/cognizant.png" },
        { id: "deloitte", name: "Deloitte", logo: "/images/logos/deloitte.png" },
        { id: "tcs", name: "TCS", logo: "/images/logos/tcs.png" },
        { id: "mercedes", name: "Mercedes-Benz", logo: "/images/logos/mercedes.png" },
      ],
    },
  ];
}

export async function getExperts(): Promise<Expert[]> {
  return [
    {
      id: "expert-1",
      name: "Cristina Shuval",
      photo: "/images/experts/photo-cutout.png",
      currentRole: "Project Managment",
      qualification: "PMP, CST",
      experience: "14 Years",
      linkedInUrl: "https://www.linkedin.com/",
      about:
        "Cristina is a delivery expert who partners with enterprises to modernise project operating models and build high-performing delivery cultures.",
      expertise: [
        "Project Portfolio Management",
        "Agile Methodologies",
        "Unix",
        "SDLC",
        "Agile and Scrum",
      ],
      workedWithLabel: "He has worked with",
      companies: [
        { id: "deloitte", name: "Deloitte", logo: "/images/logos/deloitte.png" },
        { id: "mercedes", name: "Mercedes-Benz", logo: "/images/logos/mercedes.png" },
      ],
    },
    {
      id: "expert-2",
      name: "Rohan Mehta",
      photo: "/images/experts/photo-cutout.png",
      currentRole: "SAFe Consultant",
      qualification: "SAFe SPC, SSM",
      experience: "16 Years",
      linkedInUrl: "https://www.linkedin.com/",
      about:
        "Rohan helps organisations scale Agile with SAFe, standing up ARTs, clarifying roles, and improving value-stream flow across portfolios.",
      expertise: [
        "SAFe",
        "Value Stream Mapping",
        "ART Launch",
        "Lean Portfolio",
        "Agile Leadership",
      ],
      workedWithLabel: "He has worked with",
      companies: [
        { id: "tcs", name: "TCS", logo: "/images/logos/tcs.png" },
        { id: "deloitte", name: "Deloitte", logo: "/images/logos/deloitte.png" },
        { id: "cognizant", name: "Cognizant", logo: "/images/logos/cognizant.png" },
      ],
    },
    {
      id: "expert-3",
      name: "Elena Fischer",
      photo: "/images/experts/photo-cutout.png",
      currentRole: "Kanban Trainer",
      qualification: "AKT, KMP",
      experience: "11 Years",
      linkedInUrl: "https://www.linkedin.com/",
      about:
        "Elena trains teams on Kanban systems, visual management, and continuous improvement so work becomes more predictable and transparent.",
      expertise: [
        "Kanban",
        "Flow Metrics",
        "WIP Limits",
        "Service Delivery",
        "Continuous Improvement",
      ],
      workedWithLabel: "He has worked with",
      companies: [
        { id: "mercedes", name: "Mercedes-Benz", logo: "/images/logos/mercedes.png" },
        { id: "cognizant", name: "Cognizant", logo: "/images/logos/cognizant.png" },
      ],
    },
    {
      id: "expert-4",
      name: "James Okafor",
      photo: "/images/experts/photo-cutout.png",
      currentRole: "DevOps Lead",
      qualification: "AWS SA, CKA",
      experience: "13 Years",
      linkedInUrl: "https://www.linkedin.com/",
      about:
        "James designs CI/CD platforms and platform-engineering practices that help product teams ship safely and frequently in cloud environments.",
      expertise: [
        "CI/CD",
        "Kubernetes",
        "Cloud Architecture",
        "Infrastructure as Code",
        "SRE Practices",
      ],
      workedWithLabel: "He has worked with",
      companies: [
        { id: "cognizant", name: "Cognizant", logo: "/images/logos/cognizant.png" },
        { id: "tcs", name: "TCS", logo: "/images/logos/tcs.png" },
        { id: "mercedes", name: "Mercedes-Benz", logo: "/images/logos/mercedes.png" },
        { id: "deloitte", name: "Deloitte", logo: "/images/logos/deloitte.png" },
      ],
    },
  ];
}

export async function getTestimonialsData(): Promise<TestimonialsData> {
  return {
    heading: "Students Testimonials",
    description:
      "Discover how thousands of learners are transforming their educational journeys through EduFlow’s immersive platform.",
    joinedAvatars: [
      "/images/testimonials/avatar-strip-1.jpg",
      "/images/testimonials/avatar-strip-2.jpg",
      "/images/testimonials/avatar-strip-3.jpg",
    ],
    joinedLabel: "Join 12k+ other students",
    testimonials: [
      {
        id: "testimonial-1",
        quote:
          "\"Hi, I'm Jordan. Since taking these online courses, it helped me to change my life forever. I can learn new skills more easily and quickly.\"",
        name: "Jordan Smith",
        role: "Math Student",
        avatar: "/images/testimonials/avatar-card.jpg",
        linkedinHref: "#",
      },
      {
        id: "testimonial-2",
        quote:
          "\"Hi, I'm Taylor, and these courses have really helped me improve my work. They saved me time and refreshed my knowledge.\"",
        name: "Taylor Brooks",
        role: "Math Student",
        avatar: "/images/testimonials/avatar-card.jpg",
        linkedinHref: "#",
      },
      {
        id: "testimonial-3",
        quote:
          "\"Hello! My name is Ming-er. I absolutely love these online courses. They have improved my learning experience to new heights.\"",
        name: "Ming-er Chen",
        role: "Math Student",
        avatar: "/images/testimonials/avatar-card.jpg",
        linkedinHref: "#",
      },
      {
        id: "testimonial-4",
        quote:
          "\"These sessions gave me clarity on Agile delivery. I now lead my squad with more confidence and much better outcomes.\"",
        name: "Aisha Khan",
        role: "Product Owner",
        avatar: "/images/testimonials/avatar-strip-1.jpg",
        linkedinHref: "#",
      },
      {
        id: "testimonial-5",
        quote:
          "\"Practical, mentor-led, and career-focused. Empiric helped me land a stronger role within months of finishing.\"",
        name: "Carlos Mendes",
        role: "Scrum Master",
        avatar: "/images/testimonials/avatar-strip-2.jpg",
        linkedinHref: "#",
      },
      {
        id: "testimonial-6",
        quote:
          "\"I finally understood SAFe in a real-world context. The instructors made complex ideas simple and actionable.\"",
        name: "Priya Nair",
        role: "Program Analyst",
        avatar: "/images/testimonials/avatar-strip-3.jpg",
        linkedinHref: "#",
      },
    ],
  };
}

export async function getTrainingPartners(): Promise<TrainingPartner[]> {
  return [
    { id: "ltp", name: "Scrum Alliance LTP", logo: "/images/partner/1.png" },
    { id: "scrum-alliance", name: "Scrum Alliance", logo: "/images/partner/2.png" },
    { id: "ptp", name: "PTP", logo: "/images/partner/3.png" },
    { id: "platinum-spct", name: "Platinum SPCT", logo: "/images/partner/4.png" },
    { id: "pmi", name: "PMI", logo: "/images/partner/5.png" },
    { id: "axelos", name: "Axelos", logo: "/images/partner/6.png" },
    { id: "peoplecert", name: "PeopleCert", logo: "/images/partner/7.png" },
    { id: "scrum-org", name: "Scrum.org", logo: "/images/partner/8.png" },
  ];
}

export async function getFooterData(): Promise<FooterData> {
  return {
    description:
      "Instructor-led Agile, SAFe, Scrum, PMP, Kanban and AI training for professionals, teams, and organizations. Reliable. Every Time.",
    phone: "+91 73 38 38 6668",
    email: "info@contact.com",
    linkGroups: [
      {
        id: "company",
        heading: "Company",
        links: [
          { id: "about-us", label: "About Us", href: "/about-us" },
          { id: "about-founder", label: "About Our Founder", href: "/about-founder" },
          { id: "corporate-training", label: "Corporate Training", href: "/corporate-training" },
          { id: "customer-speak", label: "Customer Speak", href: "/customer-speak" },
          { id: "become-instructor", label: "Become An Instructor", href: "/become-an-instructor" },
          { id: "partner-with-us", label: "Partner With Us", href: "/partner-with-us" },
        ],
      },
      {
        id: "offerings",
        heading: "Offerings",
        links: [
          { id: "live-virtual-training", label: "Live Virtual Training", href: "/offerings/live-virtual-training" },
          { id: "classroom-training", label: "Classroom Training", href: "/offerings/classroom-training" },
          { id: "corporate-training-offering", label: "Corporate Training", href: "/offerings/corporate-training" },
        ],
      },
      {
        id: "resources",
        heading: "Resources",
        links: [
          { id: "blogs", label: "Blogs", href: "/blog" },
          { id: "resources", label: "Resources", href: "/resources" },
          { id: "contact-us", label: "Contact Us", href: "/contact-us" },
          { id: "terms", label: "Terms and Conditions", href: "/terms-and-conditions" },
          { id: "privacy", label: "Privacy Policy", href: "/privacy-policy" },
          { id: "refund", label: "Refund Policy", href: "/refund-policy" },
        ],
      },
    ],
    socialLinks: [
      { id: "facebook", label: "Facebook", href: "#", icon: "/images/footer/icon-facebook.png" },
      { id: "instagram", label: "Instagram", href: "#", icon: "/images/footer/icon-instagram.svg" },
      { id: "linkedin", label: "LinkedIn", href: "#", icon: "/images/footer/icon-linkedin.svg" },
      { id: "globe", label: "Website", href: "#", icon: "/images/footer/icon-globe.svg" },
      { id: "youtube", label: "YouTube", href: "#", icon: "/images/footer/icon-youtube.svg" },
      { id: "x", label: "X", href: "#", icon: "/images/footer/icon-x.svg" },
    ],
    learningPaths: [
      {
        id: "safe",
        heading: "SAFe",
        links: [
          { id: "leading-safe", label: "Leading SAFe Certification", href: "/safe/leading-safe" },
          { id: "safe-popm", label: "SAFe POPM Certification", href: "/safe/safe-popm" },
          { id: "safe-scrum-master", label: "SAFe Scrum Master", href: "/safe/safe-scrum-master" },
          {
            id: "safe-advanced-scrum-master",
            label: "SAFe Advanced Scrum Master",
            href: "/safe/safe-advanced-scrum-master",
          },
          {
            id: "release-train-engineer",
            label: "Release Train Engineer",
            href: "/safe/release-train-engineer",
          },
          { id: "pi-planning", label: "PI Planning Training", href: "/safe/pi-planning" },
        ],
      },
      {
        id: "scrum-and-agile",
        heading: "Scrum and Agile",
        links: [
          {
            id: "certified-scrum-master",
            label: "Certified Scrum Master",
            href: "/scrum/certified-scrum-master",
          },
          { id: "cspo", label: "CSPO Certification", href: "/scrum/cspo" },
          {
            id: "professional-scrum-master",
            label: "Professional Scrum Master",
            href: "/scrum/professional-scrum-master",
          },
          {
            id: "professional-scrum-product-owner",
            label: "Professional Scrum Product Owner",
            href: "/scrum/professional-scrum-product-owner",
          },
          { id: "icp-acc", label: "ICP-ACC Agile Coaching", href: "/agile/icp-acc" },
          {
            id: "scrum-master-career-accelerator",
            label: "Scrum Master Career Accelerator",
            href: "/scrum/scrum-master-career-accelerator",
          },
          {
            id: "product-owner-career-accelerator",
            label: "Product Owner Career Accelerator",
            href: "/scrum/product-owner-career-accelerator",
          },
        ],
      },
      {
        id: "project-management",
        heading: "Project Management",
        links: [
          {
            id: "pmp-certification",
            label: "PMP Certification Training",
            href: "/project-management/pmp-certification",
          },
        ],
      },
      {
        id: "kanban",
        heading: "Kanban",
        links: [
          {
            id: "kanban-system-design",
            label: "Kanban System Design",
            href: "/agile/kanban-system-design",
          },
          {
            id: "kanban-systems-improvement",
            label: "Kanban Systems Improvement",
            href: "/agile/kanban-systems-improvement",
          },
          {
            id: "team-kanban-practitioner",
            label: "Team Kanban Practitioner",
            href: "/agile/team-kanban-practitioner",
          },
          {
            id: "scrum-better-with-kanban",
            label: "Scrum Better with Kanban",
            href: "/agile/scrum-better-with-kanban",
          },
        ],
      },
      {
        id: "ai-courses",
        heading: "AI Courses",
        links: [
          {
            id: "ai-powered-product-manager",
            label: "AI Powered Product Manager",
            href: "/cloud/ai-powered-product-manager",
          },
          {
            id: "ai-for-scrum-masters",
            label: "AI for Scrum Masters",
            href: "/cloud/ai-for-scrum-masters",
          },
          {
            id: "ai-for-product-owners",
            label: "AI for Product Owners",
            href: "/cloud/ai-for-product-owners",
          },
          {
            id: "ai-for-project-managers",
            label: "AI for Project Managers",
            href: "/cloud/ai-for-project-managers",
          },
          {
            id: "ai-driven-sprint-planning",
            label: "AI-Driven Sprint Planning",
            href: "/cloud/ai-driven-sprint-planning",
          },
          {
            id: "ai-for-agile-leaders",
            label: "AI for Agile Leaders",
            href: "/cloud/ai-for-agile-leaders",
          },
        ],
      },
    ],
    activeProgramsLabel: "24 active programs",
    paymentMethods: [
      { id: "amex", name: "American Express", logo: "/images/footer/pay-amex-clean.png" },
      { id: "apple-pay", name: "Apple Pay", logo: "/images/footer/pay-applepay-clean.png" },
      { id: "google-pay", name: "Google Pay", logo: "/images/footer/pay-googlepay-clean.png" },
      { id: "diners", name: "Diners Club", logo: "/images/footer/pay-diners-clean.png" },
      { id: "mastercard", name: "Mastercard", logo: "/images/footer/pay-mastercard-clean.png" },
      { id: "discover", name: "Discover", logo: "/images/footer/pay-discover-clean.png" },
      { id: "visa", name: "Visa", logo: "/images/footer/pay-visa-clean.png" },
      { id: "shop", name: "Shop Pay", logo: "/images/footer/pay-shop-clean.png" },
    ],
    copyrightContacts: {
      email: "info@contact.com",
      phone: "+91 73 38 38 6668",
      queryLabel: "Drop a Query",
      queryHref: "/contact-us",
    },
  };
}
