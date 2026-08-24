export type FaqCategory = {
  id: string;
  name: string;
  shortName: string;
  iconName: string;
  description: string;
};

export type FaqItem = {
  id: string;
  categoryId: string;
  categoryName: string;
  question: string;
  answer: string;
  tags?: string[];
  popular?: boolean;
};

export const FAQ_CATEGORIES: FaqCategory[] = [
  {
    id: "all",
    name: "All Questions",
    shortName: "All",
    iconName: "lucide:help-circle",
    description: "Browse our complete repository of frequently asked questions.",
  },
  {
    id: "general",
    name: "General & Enrollment",
    shortName: "Enrollment",
    iconName: "lucide:book-open",
    description: "How training works, registration steps, learning platforms, and prerequisites.",
  },
  {
    id: "certifications",
    name: "Certifications & Exams",
    shortName: "Exams & Certs",
    iconName: "lucide:award",
    description: "Accreditation bodies, exam voucher details, passing scores, and digital credentials.",
  },
  {
    id: "schedules",
    name: "Batches & Live Classes",
    shortName: "Schedules",
    iconName: "lucide:calendar",
    description: "Weekday & weekend timings, guaranteed batches, attendance, and rescheduling.",
  },
  {
    id: "pricing",
    name: "Pricing, Offers & Refunds",
    shortName: "Pricing & Refunds",
    iconName: "lucide:credit-card",
    description: "Early bird offers, GST invoicing, EMI options, and cancellation terms.",
  },
  {
    id: "corporate",
    name: "Corporate & Team Training",
    shortName: "Corporate",
    iconName: "lucide:building-2",
    description: "Customized enterprise cohorts, group discounts, and bespoke role-based paths.",
  },
  {
    id: "support",
    name: "Post-Training & Support",
    shortName: "Support & PDUs",
    iconName: "lucide:shield-check",
    description: "Mock exams, SEU/PDU maintenance, instructor mentoring, and community access.",
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  // --- Category: General & Enrollment ---
  {
    id: "how-to-enroll",
    categoryId: "general",
    categoryName: "General & Enrollment",
    popular: true,
    question: "How do I enroll in a course or certification batch?",
    answer:
      "Enrolling is quick and simple. Browse our courses catalog, select your preferred course and upcoming batch schedule (Weekday or Weekend), and click 'Enroll Now'. You can complete checkout securely via credit/debit cards, UPI, net banking, or EMI. You will instantly receive an automated booking confirmation and onboarding email with session details.",
    tags: ["enroll", "registration", "booking", "checkout"],
  },
  {
    id: "delivery-mode",
    categoryId: "general",
    categoryName: "General & Enrollment",
    popular: true,
    question: "Are the courses live instructor-led or pre-recorded videos?",
    answer:
      "All our core certification workshops are **100% live, interactive instructor-led virtual sessions** conducted via Zoom or MS Teams. You engage directly with certified instructors, collaborate on real-world simulations, and participate in breakout room activities. Post-training, you also receive lifetime access to curated study kits, mock question banks, and session resources.",
    tags: ["live", "format", "instructor", "online", "virtual"],
  },
  {
    id: "course-materials",
    categoryId: "general",
    categoryName: "General & Enrollment",
    question: "What materials and study resources do I receive upon enrollment?",
    answer:
      "You receive official digital courseware licensed from the certifying body (Scaled Agile, PMI, Scrum Alliance, or Kanban University), comprehensive downloadable slide decks, exam study guides, curated flashcards, mock exam simulator access, and step-by-step exam registration instructions.",
    tags: ["materials", "curriculum", "study guide", "resources"],
  },
  {
    id: "missed-class",
    categoryId: "general",
    categoryName: "General & Enrollment",
    question: "What happens if I miss a live class or session?",
    answer:
      "We understand work and personal commitments. If you miss a module, you can attend the missed session in our next upcoming batch at no extra cost. In addition, our instructors and support team are available to answer any questions and help you catch up on key concepts.",
    tags: ["missed", "recording", "catch up", "attendance"],
  },
  {
    id: "course-prerequisites",
    categoryId: "general",
    categoryName: "General & Enrollment",
    question: "Are there any prerequisites to join your certification training?",
    answer:
      "Most foundational and intermediate courses (like Leading SAFe®, CSM®, CSPO®, and DAF®) do not have mandatory prerequisites, though prior familiarity with Agile concepts or software delivery is recommended. Advanced credentials (such as PMP® or LPM®) have specific professional experience requirements defined by PMI or Scaled Agile.",
    tags: ["prerequisites", "eligibility", "requirements"],
  },

  // --- Category: Certifications & Exams ---
  {
    id: "exam-fee-included",
    categoryId: "certifications",
    categoryName: "Certifications & Exams",
    popular: true,
    question: "Is the official certification exam fee included in the course price?",
    answer:
      "Yes! For all SAFe® courses (Leading SAFe®, SAFe® POPM, SAFe® Scrum Master), Scrum Alliance courses (CSM®, CSPO®), and Kanban University courses, the official certification exam fee and first attempt voucher are **100% included** in the course price. For PMP®, the 35 Contact Hours certificate is included, while the exam fee is paid directly to PMI during application submission.",
    tags: ["exam fee", "voucher", "cost", "safe", "csm", "pmp"],
  },
  {
    id: "exam-scheduling",
    categoryId: "certifications",
    categoryName: "Certifications & Exams",
    popular: true,
    question: "How and when do I schedule and take my certification exam?",
    answer:
      "Upon course completion, your instructor will submit your attendance to the official certification body. You will receive an invitation to access your learner portal (e.g. SAFe® Studio, Scrum Alliance Dashboard, or PMI.org). Exams are taken online from the comfort of your home or office at any time within your voucher validity window (typically 30 days post-course).",
    tags: ["scheduling", "online exam", "safe studio", "portal"],
  },
  {
    id: "digital-badge-certificate",
    categoryId: "certifications",
    categoryName: "Certifications & Exams",
    popular: true,
    question: "When and how do I receive my digital certificate and verifiable badge?",
    answer:
      "Upon passing the online exam, your official certificate and verifiable digital badge (issued via Credly or the certifying body) are generated immediately. You can download the high-resolution PDF certificate and showcase your digital badge directly on LinkedIn and your resume.",
    tags: ["badge", "certificate", "credly", "linkedin"],
  },
  {
    id: "exam-retake-policy",
    categoryId: "certifications",
    categoryName: "Certifications & Exams",
    question: "What is the retake policy if I do not pass the exam on my first attempt?",
    answer:
      "While over 98% of our learners pass on their first attempt thanks to our comprehensive mock tests, retake policies are governed by the respective body. For SAFe®, a second attempt can be taken immediately for a nominal fee ($50 paid to Scaled Agile). Our instructors also provide 1-on-1 doubt clearing to ensure you pass on your next try.",
    tags: ["retake", "fail", "second attempt", "policy"],
  },
  {
    id: "certificate-validity-renewal",
    categoryId: "certifications",
    categoryName: "Certifications & Exams",
    question: "How long are the certifications valid, and how do I renew them?",
    answer:
      "Most Agile and Scrum certifications (SAFe®, Scrum Alliance) are valid for 1 or 2 years, while PMI credentials (PMP®) are valid for 3 years. Renewals require submitting continuing education credits (PDUs for PMI or SEUs for Scrum Alliance). Attending our webinars and advanced workshops helps you easily maintain your active status.",
    tags: ["validity", "renewal", "pdu", "seu", "expiry"],
  },
  {
    id: "global-recognition",
    categoryId: "certifications",
    categoryName: "Certifications & Exams",
    question: "Are Empiric's certifications globally recognized by Fortune 500 companies?",
    answer:
      "Yes. We partner exclusively with official global accreditation bodies including Scaled Agile, Inc. (Silver Partner), Project Management Institute (PMI), Scrum Alliance, and Kanban University. Your credentials carry identical international validity and credibility recognized by top global tech, finance, consulting, and Fortune 500 enterprises.",
    tags: ["global", "fortune 500", "recognition", "accreditation"],
  },

  // --- Category: Batches & Live Classes ---
  {
    id: "batch-timings",
    categoryId: "schedules",
    categoryName: "Batches & Live Classes",
    popular: true,
    question: "What are the standard timings for weekday and weekend cohorts?",
    answer:
      "We offer flexible schedules tailored to working professionals:\n\n• **Weekend Batches**: Saturdays & Sundays, typically 09:00 AM – 05:00 PM IST (or 10:00 AM – 06:00 PM IST).\n• **Weekday Morning Batches**: 4 half-day sessions, 07:00 AM – 11:00 AM IST.\n• **Weekday Full-Day Batches**: 2 full-day sessions, 09:00 AM – 05:00 PM IST.\n\nCustom timezone cohorts (US EST, UK GMT, Singapore SGT) are also scheduled monthly.",
    tags: ["timings", "weekend", "weekday", "timezone", "schedule"],
  },
  {
    id: "reschedule-policy",
    categoryId: "schedules",
    categoryName: "Batches & Live Classes",
    popular: true,
    question: "Can I reschedule my batch date if an unexpected schedule conflict occurs?",
    answer:
      "Yes, absolutely. We offer **free batch rescheduling**. If your availability changes, simply email our support team at **info@empiriclab.in** or message us at least 48 hours prior to the batch start date, and we will shift you to any upcoming scheduled cohort of your choice.",
    tags: ["reschedule", "change date", "postpone", "flexibility"],
  },
  {
    id: "batch-guaranteed",
    categoryId: "schedules",
    categoryName: "Batches & Live Classes",
    question: "What does the '✓ Batch Guaranteed' badge mean on the schedule?",
    answer:
      "A 'Batch Guaranteed' badge indicates that the cohort has met the minimum enrollment threshold and is **100% confirmed to run** on the listed dates. You can plan your calendar, leave, and study timeline with complete certainty.",
    tags: ["batch guaranteed", "confirmed", "schedule certainty"],
  },
  {
    id: "tech-requirements",
    categoryId: "schedules",
    categoryName: "Batches & Live Classes",
    question: "What technical setup do I need to attend live online classes?",
    answer:
      "You only need a desktop computer or laptop with a stable broadband internet connection (minimum 5 Mbps), working audio (headset/microphone), a webcam for interactive sessions, and the latest version of Zoom or Microsoft Teams. All collaboration boards (Mural, Miro) are cloud-based and accessible via standard web browsers.",
    tags: ["system requirements", "zoom", "laptop", "setup"],
  },

  // --- Category: Pricing, Offers & Refunds ---
  {
    id: "early-bird-pricing",
    categoryId: "pricing",
    categoryName: "Pricing, Offers & Refunds",
    popular: true,
    question: "How does the Early Bird discount work, and when does it expire?",
    answer:
      "Early Bird pricing offers significant savings (often 30% to 50% off standard course fees) for learners who register early. The discount remains active until **10 days prior to the batch start date** or until the allotted early bird seats (typically 5–10 seats per cohort) are fully booked. Once the seats are exhausted or the date expires, the standard price applies.",
    tags: ["early bird", "discount", "offer", "savings"],
  },
  {
    id: "payment-methods",
    categoryId: "pricing",
    categoryName: "Pricing, Offers & Refunds",
    popular: true,
    question: "What payment methods and currencies are supported?",
    answer:
      "We support all major payment instruments through secure payment gateways: Credit Cards (Visa, MasterCard, Amex), Debit Cards, UPI (Google Pay, PhonePe, Paytm), Net Banking across 50+ banks, Corporate Purchase Orders / NEFT / RTGS, and international cards. Flexible no-cost / low-cost EMI options are also available at checkout.",
    tags: ["payment", "upi", "credit card", "net banking", "emi"],
  },
  {
    id: "gst-tax-invoices",
    categoryId: "pricing",
    categoryName: "Pricing, Offers & Refunds",
    question: "Do you provide GST tax invoices for company reimbursements?",
    answer:
      "Yes. All prices are transparently displayed. If you or your company need a GST invoice for tax deduction or employer reimbursement, simply provide your Company Name and GSTIN number during checkout or to our support team, and an official GST tax invoice will be emailed to you.",
    tags: ["gst", "invoice", "tax", "reimbursement", "corporate invoice"],
  },
  {
    id: "emi-installments",
    categoryId: "pricing",
    categoryName: "Pricing, Offers & Refunds",
    question: "Are EMI or installment options available for individual learners?",
    answer:
      "Yes! We partner with leading financial providers and credit card issuers to offer **flexible 3, 6, 9, and 12-month EMI plans**. You can select the EMI option on our secure checkout gateway to view monthly breakdown amounts before completing payment.",
    tags: ["emi", "installments", "financing", "monthly payment"],
  },
  {
    id: "refund-policy",
    categoryId: "pricing",
    categoryName: "Pricing, Offers & Refunds",
    question: "What is your refund and cancellation policy?",
    answer:
      "We maintain a transparent, learner-friendly policy. If you cancel your enrollment at least 7 days before the batch start date, you are eligible for a full refund minus nominal processing charges. Alternatively, you can reschedule to any future batch or transfer your seat to a colleague at 100% value without any penalties. Please review our detailed [Refund Policy](/refund-policy) for full terms.",
    tags: ["refund", "cancellation", "money back", "terms"],
  },

  // --- Category: Corporate & Team Training ---
  {
    id: "corporate-training-customization",
    categoryId: "corporate",
    categoryName: "Corporate & Team Training",
    popular: true,
    question: "Do you provide customized training programs for corporate teams?",
    answer:
      "Yes. We specialize in enterprise-wide Agile and leadership upskilling. Our programs are co-designed with your L&D leaders to align with your organization's specific tech stacks, delivery tools, case studies, and enterprise frameworks. We have trained teams across Fortune 500 enterprises, GCCs, and IT service giants.",
    tags: ["corporate", "customized", "enterprise", "teams", "l&d"],
  },
  {
    id: "corporate-group-discounts",
    categoryId: "corporate",
    categoryName: "Corporate & Team Training",
    question: "Are group discounts available for teams of 5 or more?",
    answer:
      "Yes! We offer tiered volume discounts for corporate teams registering 5+ employees in public cohorts, as well as dedicated private cohort pricing for teams of 10 to 100+ professionals. Private cohorts allow customized delivery timings and confidential internal discussions.",
    tags: ["group discount", "bulk pricing", "private cohort", "teams"],
  },
  {
    id: "corporate-delivery-modes",
    categoryId: "corporate",
    categoryName: "Corporate & Team Training",
    question: "What delivery formats are available for enterprise clients?",
    answer:
      "We offer flexible enterprise delivery options:\n\n1. **Live Virtual Training**: Interactive online cohorts across global timezones.\n2. **On-Site Classroom Training**: Instructor delivered at your company premises or preferred venue.\n3. **Hybrid Model**: Combination of intensive workshops followed by hands-on coaching and post-training mentoring.",
    tags: ["onsite", "hybrid", "virtual", "classroom", "corporate"],
  },
  {
    id: "corporate-proposal-request",
    categoryId: "corporate",
    categoryName: "Corporate & Team Training",
    question: "How can our L&D team request a corporate training proposal or quote?",
    answer:
      "You can submit a brief enquiry via our [Contact Page](/contact-us#enquiry) or email our enterprise solutions desk at **info@empiriclab.in**. A senior learning advisor will connect within 2 business hours to understand your competency roadmap and provide a customized proposal.",
    tags: ["proposal", "quotation", "rfp", "contact", "enterprise"],
  },

  // --- Category: Post-Training & Support ---
  {
    id: "post-training-support",
    categoryId: "support",
    categoryName: "Post-Training & Support",
    popular: true,
    question: "What mentorship and support do I receive after the training ends?",
    answer:
      "Learning doesn't stop when the workshop concludes. You receive:\n\n• Ongoing direct access to instructors via WhatsApp/Email for exam clarification.\n• Access to our alumni community for networking, job opportunities, and Agile discussions.\n• Complimentary invites to monthly webinars, masterclasses, and Agile leadership meetups.\n• Assistance with continuing education credits (PDUs / SEUs) for license maintenance.",
    tags: ["post training", "mentorship", "alumni", "support"],
  },
  {
    id: "mock-tests-practice",
    categoryId: "support",
    categoryName: "Post-Training & Support",
    popular: true,
    question: "Do you provide mock tests and exam practice simulators?",
    answer:
      "Yes. All learners get access to timed mock exam simulators with realistic question pools modeled after the current official exam syllabus. Detailed answer rationales and domain score breakdowns help you pinpoint areas for review before attempting the real exam.",
    tags: ["mock test", "practice exam", "simulator", "sample questions"],
  },
  {
    id: "trainer-credentials",
    categoryId: "support",
    categoryName: "Post-Training & Support",
    question: "Who are the instructors at Empiric, and what are their credentials?",
    answer:
      "Our instructors are accredited industry veterans with 15–25+ years of real-world enterprise delivery experience, led by Chief Consultant **Dr. Koti Reddy Bhavanam, Ph.D.** (Certified SAFe® Practice Consultant SPC/SPCT, Enterprise Agile Transformation Coach, and Neuro-Linguistic Programming Master Practitioner). Every trainer is certified by official bodies to deliver top-tier instruction.",
    tags: ["trainers", "faculty", "dr koti reddy", "spc", "agile coach"],
  },
  {
    id: "pdu-seu-credits",
    categoryId: "support",
    categoryName: "Post-Training & Support",
    question: "How do I claim PDUs and SEUs after completing an Empiric training?",
    answer:
      "After attending the workshop, we provide you with a Course Completion Certificate indicating the exact learning hours (e.g. 16 Contact Hours / 16 PDUs for 2-day courses; 35 PDUs for PMP®). You can log in to the PMI CCRS portal or Scrum Alliance dashboard and submit the course claim using the instructions provided in your course pack.",
    tags: ["pdu", "seu", "claim credits", "ccrs", "pmi"],
  },
];
