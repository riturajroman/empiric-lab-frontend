/**
 * Blog inner (detail) page content.
 * Async getters so each can later swap to a real API call.
 */
import type { InnerBlogPageData } from "@/types/innerblog";

const DEFAULT_SLUG = "how-to-pass-itil-4-foundation";

export async function getInnerBlogSlugs(): Promise<string[]> {
  return [DEFAULT_SLUG];
}

export async function getInnerBlogPageData(slug: string): Promise<InnerBlogPageData | null> {
  if (slug !== DEFAULT_SLUG) return null;

  return {
    slug: DEFAULT_SLUG,
    hero: {
      breadcrumbs: [
        { id: "home", label: "Home", href: "/", isHome: true },
        { id: "blog", label: "Blog", href: "/blog" },
        { id: "itil", label: "ITIL", href: "/blog" },
        { id: "current", label: "How to Pass the ITIL 4 Foundation Level Certification Exam" },
      ],
      title: "How to Pass the ITIL 4 Foundation Level Certification Exam",
      description:
        "Customized training solutions that build deep capabilities, boost organizational performance, and accelerate growth at scale.",
      backgroundImage: "/images/innerblog/hero-bg.jpg",
      primaryCta: { label: "Request a Corporate Plan", href: "/safe" },
      secondaryCta: { label: "Download Brochure", href: "/safe" },
    },
    article: {
      title: "How to Pass the ITIL 4 Foundation Level Certification Exam",
      authorName: "Harry Narang",
      authorHref: "#author",
      publishedLabel: "published on Feb 18, 2024",
      readTime: "10 min read",
      shareCount: "100 shares",
      featuredImage: "/images/blog/post-1.jpg",
      featuredImageAlt: "Professionals collaborating in a learning space",
      blocks: [
        {
          type: "paragraph",
          id: "p1",
          text: "ITIL 4 Foundation is one of the most recognized entry points into modern IT service management. Whether you are starting your ITSM career or aligning your team with industry best practices, clearing this exam builds a strong shared language for value delivery across the organization.",
        },
        {
          type: "paragraph",
          id: "p2",
          text: "This guide walks through what the exam covers, how to prepare efficiently, and the habits successful candidates use in the final weeks before test day so you can approach the certification with clarity and confidence.",
        },
        {
          type: "paragraph",
          id: "p3",
          text: "The ITIL 4 Foundation exam typically includes multiple-choice questions focused on key concepts, guiding principles, the four dimensions of service management, and the service value system.",
        },
        {
          type: "cta",
          id: "c1",
          label: "Register For Foundation Plus",
          href: "/safe",
        },
        {
          type: "heading",
          id: "h-takeaways",
          text: "Key Takeaways",
        },
        {
          type: "checklist",
          id: "l-takeaways",
          items: [
            "Review the official syllabus and map every topic to a clear weekly study plan before you begin.",
            "Practice with timed mock exams early so you build pacing confidence and reduce exam-day anxiety.",
            "Focus on precise terminology — many questions test definitions and subtle wording differences.",
            "Connect each principle to a real workplace scenario so concepts stick beyond memorization.",
            "Keep a one-page summary of guiding principles and practices you confuse most often.",
            "Join a peer discussion or instructor-led cohort to clarify edge cases quickly.",
            "Schedule your exam only after scoring consistently well on at least two full-length mocks.",
          ],
        },
        {
          type: "heading",
          id: "h-need",
          text: "What you need to know",
        },
        {
          type: "checklist",
          id: "l-need",
          items: [
            "Understand the service value system and how value streams connect demand to outcomes.",
            "Know the four dimensions of service management and why each one matters in delivery.",
            "Memorize the seven guiding principles and how they influence decision-making.",
            "Be able to explain key practices at a foundation level without overcomplicating them.",
            "Recognize how continual improvement sits across the entire value chain.",
            "Practice distinguishing similar terms that appear as distractors in exam options.",
            "Plan light revision the day before the exam rather than last-minute cramming.",
          ],
        },
        {
          type: "heading",
          id: "h-conclusion",
          text: "Conclusion and Summary",
        },
        {
          type: "paragraph",
          id: "p4",
          text: "With structured preparation and the right training partner, most professionals can clear ITIL 4 Foundation on the first attempt and apply the concepts immediately at work. Keep your routine simple, measure progress with mocks, and stay consistent.",
        },
        {
          type: "bullets",
          id: "l-summary",
          items: [
            "Start with the syllabus and a realistic calendar",
            "Use mocks to find weak areas early",
            "Revise principles and practices daily in short sessions",
            "Book the exam once your mock scores are stable",
          ],
        },
      ],
    },
    author: {
      name: "Harry Narang",
      role: "SAFe® Practice Consultant & Agile Coach",
      avatar: "/images/blog/avatar-1.jpg",
      bio: "Harry Narang is a SAFe® Practice Consultant and Agile Coach based in Toronto.",
      moreArticlesLabel: "More articles by Harry",
      moreArticlesHref: "/blog",
    },
    membershipCta: {
      heading: "Master the Right Skills & Boost Your Career",
      subtitle: "Avail your free 1:1 mentorship session",
      ctaLabel: "Schedule Free Call!",
      ctaHref: "/safe",
      image: "/images/experts/photo-cutout.png",
      imageAlt: "Mentor ready to help you grow your career",
    },
    inquiryForm: {
      title: "Request More Information",
      subtitle: "Fill in the details below to receive more info about this course.",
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
      submitLabel: "Submit Now",
    },
    recommended: {
      title: "Recommended Reading",
      browseLabel: "View all latest research and blog",
      browseHref: "/blog",
      posts: [
        {
          id: "r1",
          title: "How ITIL 4 Helps Teams Deliver Reliable Digital Services",
          excerpt:
            "A practical walkthrough of ITIL practices that reduce incident noise and improve service outcomes.",
          image: "/images/blog/post-1.jpg",
          href: "/blog/how-to-pass-itil-4-foundation",
          category: "Industry News",
          date: "12 Jul, 2023",
        },
        {
          id: "r2",
          title: "Strategy Frameworks Leaders Use to Align Delivery Goals",
          excerpt:
            "From OKRs to portfolio themes — frameworks that keep strategy visible while teams ship.",
          image: "/images/blog/post-2.jpg",
          href: "/blog",
          category: "Industry News",
          date: "04 Aug, 2023",
        },
        {
          id: "r3",
          title: "Cloud Migration Patterns That Reduce Cost and Complexity",
          excerpt:
            "Proven migration patterns for teams moving critical workloads without pausing delivery.",
          image: "/images/blog/post-4.jpg",
          href: "/blog",
          category: "Industry News",
          date: "02 Oct, 2023",
        },
      ],
    },
  };
}
