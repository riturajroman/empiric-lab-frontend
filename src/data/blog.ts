/**
 * Blog listing page content.
 *
 * Every getter is `async` and returns a `Promise` on purpose: today the data
 * is static, but each function can be swapped for a real API call later
 * without changing the section components that consume them.
 */
import type { BlogLeadSectionData, BlogPageData } from "@/types/blog";

export async function getBlogLeadData(): Promise<BlogLeadSectionData> {
  return {
    heading: "We have successfully served",
    description: "",
    stats: [
      {
        id: "members",
        icon: "users",
        value: "3,00,000+",
        label: "Professionals Trained",
      },
      {
        id: "satisfaction",
        icon: "shield",
        value: "100%",
        label: "Success Rate",
      },
      {
        id: "countries",
        icon: "globe",
        value: "100+",
        label: "Countries",
      },
    ],
    form: {
      title: "Drop A Query",
      subtitle: "",
      firstNameLabel: "First name",
      lastNameLabel: "Last name",
      emailLabel: "E-mail",
      phoneLabel: "Phone",
      courseLabel: "Course Name",
      messageLabel: "Purpose",
      submitLabel: "Enroll Now",
      courseOptions: [
        { id: "safe", label: "Leading SAFe®" },
        { id: "csm", label: "Certified Scrum Master" },
        { id: "pmp", label: "PMP Certification" },
        { id: "aws", label: "AWS Solutions Architect" },
      ],
    },
  };
}

export async function getBlogPageData(): Promise<BlogPageData> {
  const lead = await getBlogLeadData();

  return {
    breadcrumbs: [
      { id: "home", label: "Home", href: "/", isHome: true },
      { id: "blog", label: "Blog" },
    ],
    trending: {
      title: "Trending Blogs",
      subtitle:
        "Insightful articles and realistic stories from our recent artifacts — discover preferences, patterns, and practical takeaways.",
      featured: {
        id: "featured-1",
        title: "Automation Testing Is Shifting Toward Agentic AI and CI Integration",
        excerpt:
          "Agentic AI is reshaping how teams design, execute, and maintain automated tests inside modern CI pipelines — with faster feedback and fewer brittle suites.",
        image: "/images/blog/featured.jpg",
        href: "/blog/how-to-pass-itil-4-foundation",
        author: {
          name: "Renuka Prasad",
          avatar: "/images/blog/avatar-1.jpg",
        },
        date: "24 Sep 2023",
        readTime: "15 Min read",
        views: "2.5k Views",
        ctaLabel: "Read this blog",
        saveLabel: "Save for later",
      },
    },
    explorer: {
      title: "Discover Blogs by Categories",
      topicsHeading: "Explore Topics",
      topics: [
        { id: "latest", label: "Latest Articles" },
        { id: "agile", label: "Agile Management" },
        { id: "project", label: "Project Management" },
        { id: "cloud", label: "Cloud Computing" },
        { id: "itsm", label: "IT Service Mgmt" },
        { id: "strategy", label: "Business Strategy" },
      ],
      activeTopicId: "latest",
      posts: [
        {
          id: "post-1",
          title: "How ITIL 4 Helps Teams Deliver Reliable Digital Services",
          excerpt:
            "A practical walkthrough of ITIL practices that reduce incident noise and improve service outcomes across hybrid teams.",
          image: "/images/blog/post-1.jpg",
          href: "/blog/how-to-pass-itil-4-foundation",
          category: "ITIL",
          author: { name: "John Doe", avatar: "/images/blog/avatar-2.jpg" },
          date: "12 Jul, 2023",
          readTime: "5 min read",
          topicId: "itsm",
        },
        {
          id: "post-2",
          title: "Strategy Frameworks Leaders Use to Align Delivery Goals",
          excerpt:
            "From OKRs to portfolio themes — frameworks that keep strategy visible while teams ship iteratively.",
          image: "/images/blog/post-2.jpg",
          href: "/blog/how-to-pass-itil-4-foundation",
          category: "STRATEGY",
          author: { name: "Priya Nair", avatar: "/images/blog/avatar-3.jpg" },
          date: "04 Aug, 2023",
          readTime: "7 min read",
          topicId: "strategy",
        },
        {
          id: "post-3",
          title: "Project Risks Worth Tracking Before Your Next Release",
          excerpt:
            "The early signals experienced PMs watch — and how to turn them into actionable mitigation plans.",
          image: "/images/blog/post-3.jpg",
          href: "/blog/project-risks",
          category: "PROJECT",
          author: { name: "Michael Carter", avatar: "/images/blog/avatar-4.jpg" },
          date: "19 Sep, 2023",
          readTime: "6 min read",
          topicId: "project",
        },
        {
          id: "post-4",
          title: "Cloud Migration Patterns That Reduce Cost and Complexity",
          excerpt:
            "Proven migration patterns for teams moving critical workloads without pausing delivery cadence.",
          image: "/images/blog/post-4.jpg",
          href: "/blog/cloud-migration-patterns",
          category: "CLOUD",
          author: { name: "Amara Singh", avatar: "/images/blog/avatar-1.jpg" },
          date: "02 Oct, 2023",
          readTime: "8 min read",
          topicId: "cloud",
        },
        {
          id: "post-5",
          title: "Agile Ceremonies That Actually Improve Team Flow",
          excerpt:
            "Which rituals create clarity — and which ones drain energy — when scaling Agile across multiple squads.",
          image: "/images/blog/post-1.jpg",
          href: "/blog/agile-ceremonies",
          category: "AGILE",
          author: { name: "John Doe", avatar: "/images/blog/avatar-2.jpg" },
          date: "18 Oct, 2023",
          readTime: "6 min read",
          topicId: "agile",
        },
        {
          id: "post-6",
          title: "Building a Product Roadmap Stakeholders Can Trust",
          excerpt:
            "A lightweight roadmap model that balances discovery, delivery commitments, and honest capacity planning.",
          image: "/images/blog/post-2.jpg",
          href: "/blog/product-roadmap",
          category: "PROJECT",
          author: { name: "Priya Nair", avatar: "/images/blog/avatar-3.jpg" },
          date: "01 Nov, 2023",
          readTime: "9 min read",
          topicId: "project",
        },
        {
          id: "post-7",
          title: "Service Desk Metrics That Matter Beyond Ticket Volume",
          excerpt:
            "Move past raw ticket counts and track the signals that show whether ITSM investments are working.",
          image: "/images/blog/post-3.jpg",
          href: "/blog/service-desk-metrics",
          category: "ITIL",
          author: { name: "Michael Carter", avatar: "/images/blog/avatar-4.jpg" },
          date: "14 Nov, 2023",
          readTime: "5 min read",
          topicId: "itsm",
        },
        {
          id: "post-8",
          title: "Multi-Cloud Governance Without Slowing Engineering Teams",
          excerpt:
            "Practical guardrails for cost, security, and compliance that still leave room for team autonomy.",
          image: "/images/blog/post-4.jpg",
          href: "/blog/multi-cloud-governance",
          category: "CLOUD",
          author: { name: "Amara Singh", avatar: "/images/blog/avatar-1.jpg" },
          date: "28 Nov, 2023",
          readTime: "7 min read",
          topicId: "cloud",
        },
      ],
      newsletter: {
        title: "Weekly Briefing",
        description: "Get the latest insights delivered to your inbox every week.",
        placeholder: "Your best email",
        buttonLabel: "Subscribe",
      },
    },
    courses: {
      title: "Discover Our Courses",
      subtitle: "Elevate your career with industry leading certifications.",
    },
    lead,
  };
}
