/**
 * Typed client for every `/api/v1/admin/**` + `/api/v1/auth/**` endpoint used
 * by the Admin Panel (frontend/src/app/admin/**). Mirrors backend/src/routes.ts
 * 1:1 — see that file for the authoritative route list.
 */
import {
  apiGet,
  apiGetList,
  apiPatch,
  apiPost,
  apiPut,
  apiDelete,
} from "@/lib/api";
import { getApiBaseUrl } from "@/lib/api-url";
import { getAccessToken } from "@/lib/auth-client";
import type {
  CouponItem,
  CouponFormInput,
  ListCouponsResponse,
} from "@/types/coupons";

function token() {
  return getAccessToken() ?? undefined;
}

// ---- Generic content-module CRUD (Categories, Courses, Blog, Resources, Home collections) ----

export type ContentStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export type AdminListParams = {
  page?: number;
  pageSize?: number;
  status?: ContentStatus;
  includeDeleted?: boolean;
  search?: string;
};

function qs(params: Record<string, unknown> = {}) {
  const mapped: Record<string, unknown> = { ...params };
  // ContentListShell and some list clients use includeDeleted; admin list
  // endpoints filter on `trashed=true`.
  if (mapped.includeDeleted === true || mapped.includeDeleted === "true") {
    mapped.trashed = true;
  }
  delete mapped.includeDeleted;
  const usp = new URLSearchParams();
  for (const [k, v] of Object.entries(mapped)) {
    if (v !== undefined && v !== null && v !== "") usp.set(k, String(v));
  }
  const s = usp.toString();
  return s ? `?${s}` : "";
}

/** Builds a full admin CRUD client for a `/admin/{basePath}` resource with the standard draft/publish/archive/soft-delete lifecycle. */
function makeContentClient<
  TItem,
  TCreate = Partial<TItem>,
  TUpdate = Partial<TItem>,
>(basePath: string) {
  return {
    list: (params?: AdminListParams) =>
      apiGetList<TItem>(`${basePath}${qs(params)}`, token()),
    get: (id: string) => apiGet<TItem>(`${basePath}/${id}`, token()),
    create: (data: TCreate) => apiPost<TItem>(basePath, data, token()),
    update: (id: string, data: TUpdate) =>
      apiPatch<TItem>(`${basePath}/${id}`, data, token()),
    publish: (id: string) =>
      apiPost<TItem>(`${basePath}/${id}/publish`, undefined, token()),
    archive: (id: string) =>
      apiPost<TItem>(`${basePath}/${id}/archive`, undefined, token()),
    softDelete: (id: string) => apiDelete<TItem>(`${basePath}/${id}`, token()),
    restore: (id: string) =>
      apiPost<TItem>(`${basePath}/${id}/restore`, undefined, token()),
    permanentDelete: (id: string) =>
      apiDelete<{ deleted: boolean }>(`${basePath}/${id}/permanent`, token()),
  };
}

export const adminCategories =
  makeContentClient<AdminCategory>("/admin/categories");
export type AdminCourseBatch = {
  id: string;
  courseId: string;
  startDate?: string | null;
  mode?: string | null;
  seatsTotal?: number | null;
  seatsLeft?: number | null;
};
export type AdminCourseFaq = {
  id: string;
  courseId: string;
  question: string;
  answer: string;
  order: number;
};

export const adminCourses = {
  ...makeContentClient<AdminCourse>("/admin/courses"),
  duplicate: (courseId: string) =>
    apiPost<AdminCourse>(`/admin/courses/${courseId}/duplicate`, {}, token()),
  list: (params?: AdminListParams & { categoryId?: string }) =>
    apiGetList<AdminCourse>(`/admin/courses${qs(params)}`, token()),
  addBatch: (courseId: string, data: Partial<AdminCourseBatch>) =>
    apiPost<AdminCourseBatch>(
      `/admin/courses/${courseId}/batches`,
      data,
      token(),
    ),
  updateBatch: (
    courseId: string,
    batchId: string,
    data: Partial<AdminCourseBatch>,
  ) =>
    apiPatch<AdminCourseBatch>(
      `/admin/courses/${courseId}/batches/${batchId}`,
      data,
      token(),
    ),
  deleteBatch: (courseId: string, batchId: string) =>
    apiDelete<{ deleted: boolean }>(
      `/admin/courses/${courseId}/batches/${batchId}`,
      token(),
    ),
  addFaq: (courseId: string, data: Partial<AdminCourseFaq>) =>
    apiPost<AdminCourseFaq>(`/admin/courses/${courseId}/faqs`, data, token()),
  updateFaq: (courseId: string, faqId: string, data: Partial<AdminCourseFaq>) =>
    apiPatch<AdminCourseFaq>(
      `/admin/courses/${courseId}/faqs/${faqId}`,
      data,
      token(),
    ),
  deleteFaq: (courseId: string, faqId: string) =>
    apiDelete<{ deleted: boolean }>(
      `/admin/courses/${courseId}/faqs/${faqId}`,
      token(),
    ),
  requestSlugChangeOtp: (
    courseId: string,
    data: { newSlug: string; categoryId?: string },
  ) =>
    apiPost<{ success: boolean; emailMasked: string; expiresAt: string }>(
      `/admin/courses/${courseId}/request-slug-change-otp`,
      data,
      token(),
    ),
  verifySlugChangeOtp: (
    courseId: string,
    data: { newSlug: string; otp: string },
  ) =>
    apiPost<{ verified: boolean; newSlug: string; course?: AdminCourse }>(
      `/admin/courses/${courseId}/verify-slug-change-otp`,
      data,
      token(),
    ),
};
export const adminBlog = {
  ...makeContentClient<AdminBlogPost>("/admin/blog"),
  list: (params?: AdminListParams & { authorId?: string; topicId?: string }) =>
    apiGetList<AdminBlogPost>(`/admin/blog${qs(params)}`, token()),
  listTopics: () => apiGet<AdminBlogTopic[]>("/blog/topics"),
  listAuthors: () => apiGet<AdminBlogAuthor[]>("/blog/authors"),
  createAuthor: (data: {
    name: string;
    avatarMediaId?: string | null;
    bio?: string | null;
    role?: string | null;
  }) => apiPost<AdminBlogAuthor>("/admin/blog/authors", data, token()),
  updateAuthor: (
    id: string,
    data: {
      name?: string;
      avatarMediaId?: string | null;
      bio?: string | null;
      role?: string | null;
    },
  ) => apiPatch<AdminBlogAuthor>(`/admin/blog/authors/${id}`, data, token()),
  deleteAuthor: (id: string) =>
    apiDelete<{ deleted: boolean }>(`/admin/blog/authors/${id}`, token()),
  createTopic: (data: { slug: string; label: string }) =>
    apiPost<AdminBlogTopic>("/admin/blog/topics", data, token()),
  updateTopic: (id: string, data: { slug?: string; label?: string }) =>
    apiPatch<AdminBlogTopic>(`/admin/blog/topics/${id}`, data, token()),
  deleteTopic: (id: string) =>
    apiDelete<{ deleted: boolean }>(`/admin/blog/topics/${id}`, token()),
  getPage: () => apiGet<AdminBlogPage>("/admin/blog/page", token()),
  updatePage: (data: {
    title?: string | null;
    description?: string | null;
    newsletterJson?: unknown;
    coursesSectionJson?: unknown;
    leadJson?: unknown;
    explorerJson?: unknown;
    inquiryFormJson?: unknown;
  }) => apiPatch<AdminBlogPage>("/admin/blog/page", data, token()),
};
export const adminEventsGallery = {
  ...makeContentClient<AdminEventItem>("/admin/events-gallery"),
  list: (params?: AdminListParams & { categoryId?: string }) =>
    apiGetList<AdminEventItem>(`/admin/events-gallery${qs(params)}`, token()),
  listCategories: () =>
    apiGet<AdminEventCategory[]>("/events-gallery/categories"),
  createCategory: (data: { slug: string; label: string }) =>
    apiPost<AdminEventCategory>(
      "/admin/events-gallery/categories",
      data,
      token(),
    ),
  updateCategory: (id: string, data: { slug?: string; label?: string }) =>
    apiPatch<AdminEventCategory>(
      `/admin/events-gallery/categories/${id}`,
      data,
      token(),
    ),
  deleteCategory: (id: string) =>
    apiDelete<{ deleted: boolean }>(
      `/admin/events-gallery/categories/${id}`,
      token(),
    ),
  getPage: () =>
    apiGet<AdminEventsGalleryPage>("/admin/events-gallery/page", token()),
  updatePage: (data: {
    title?: string | null;
    description?: string | null;
    coursesSectionJson?: unknown;
    leadJson?: unknown;
    explorerJson?: unknown;
    inquiryFormJson?: unknown;
  }) =>
    apiPatch<AdminEventsGalleryPage>(
      "/admin/events-gallery/page",
      data,
      token(),
    ),
};

export type AdminEventCategory = {
  id: string;
  slug: string;
  label: string;
  postCount?: number;
};

export type AdminEventItem = {
  id: string;
  slug: string;
  title: string;
  excerpt?: string | null;
  categoryId?: string | null;
  category?: AdminEventCategory | null;
  featuredMediaId?: string | null;
  featuredImageUrl?: string | null;
  featuredImageAlt?: string | null;
  eventDate?: string | null;
  location?: string | null;
  contentJson?: unknown;
  courseCtaJson?: unknown;
  heroCtaJson?: unknown;
  viewCount?: number;
  seoId?: string | null;
  seo?: AdminSeoMeta | null;
  status: ContentStatus;
  publishAt?: string | null;
  publishedAt?: string | null;
  version: number;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
};

export type AdminEventsGalleryPage = {
  id: string;
  title?: string | null;
  description?: string | null;
  coursesSectionJson?: unknown;
  leadJson?: unknown;
  explorerJson?: unknown;
  inquiryFormJson?: unknown;
  seo?: AdminSeoMeta | null;
} & Record<string, unknown>;

export type AdminBlogAuthor = {
  id: string;
  name: string;
  avatarMediaId?: string | null;
  avatarUrl?: string | null;
  bio?: string | null;
  role?: string | null;
  postCount?: number;
};
export type AdminBlogTopic = {
  id: string;
  slug: string;
  label: string;
  postCount?: number;
};
export type AdminBlogPage = {
  id: string;
  title?: string | null;
  description?: string | null;
  newsletterJson?: unknown;
  coursesSectionJson?: unknown;
  leadJson?: unknown;
  explorerJson?: unknown;
  inquiryFormJson?: unknown;
} & Record<string, unknown>;

export type ResourceTypeKey =
  | "free-ebooks"
  | "reference-books"
  | "free-tools-and-techniques"
  | "interview-questions"
  | "practice-exams"
  | "webinars"
  | "meetups"
  | "placements"
  | "podcasts";

export function adminResources(type: ResourceTypeKey) {
  return {
    ...makeContentClient<AdminResourceItem>(`/admin/resources/${type}`),
    cancelWebinar: (id: string) =>
      apiPost<{ cancelled: boolean; notifiedCount: number }>(
        `/admin/resources/webinars/${id}/cancel`,
        undefined,
        token(),
      ),
    cancelMeetup: (id: string) =>
      apiPost<{ cancelled: boolean; notifiedCount: number }>(
        `/admin/resources/meetups/${id}/cancel`,
        undefined,
        token(),
      ),
  };
}

export type AdminReferenceBooksPage = {
  id: string;
  heroJson?: unknown;
  explorerJson?: unknown;
  ctaJson?: unknown;
  webinarsStripJson?: unknown;
  seoId?: string | null;
  seo?: unknown;
} & Record<string, unknown>;

export type AdminReferenceBookCategory = {
  id: string;
  slug: string;
  label: string;
  iconKey?: string | null;
  iconMediaId?: string | null;
  iconUrl?: string | null;
  tone: string;
  order: number;
  bookCount?: number;
};

export type AdminFreeEbooksPage = AdminReferenceBooksPage;
export type AdminFreeEbookCategory = AdminReferenceBookCategory;
export type AdminFreeToolsPage = AdminReferenceBooksPage;
export type AdminFreeToolCategory = AdminReferenceBookCategory;

export const adminFreeEbooks = {
  getPage: () =>
    apiGet<AdminFreeEbooksPage>(
      "/admin/resources/free-ebooks/page",
      token(),
    ),
  updatePage: (data: {
    heroJson?: unknown;
    explorerJson?: unknown;
    ctaJson?: unknown;
    webinarsStripJson?: unknown;
    comingSoonJson?: unknown;
  }) =>
    apiPatch<AdminFreeEbooksPage>(
      "/admin/resources/free-ebooks/page",
      data,
      token(),
    ),
  listCategories: () =>
    apiGet<AdminFreeEbookCategory[]>(
      "/admin/resources/free-ebooks/categories",
      token(),
    ),
  createCategory: (data: {
    label: string;
    slug?: string;
    iconKey?: string | null;
    iconMediaId?: string | null;
    tone?: string;
    order?: number;
  }) =>
    apiPost<AdminFreeEbookCategory>(
      "/admin/resources/free-ebooks/categories",
      data,
      token(),
    ),
  updateCategory: (
    id: string,
    data: {
      label?: string;
      slug?: string;
      iconKey?: string | null;
      iconMediaId?: string | null;
      tone?: string;
      order?: number;
    },
  ) =>
    apiPatch<AdminFreeEbookCategory>(
      `/admin/resources/free-ebooks/categories/${id}`,
      data,
      token(),
    ),
  deleteCategory: (id: string) =>
    apiDelete<{ deleted: boolean }>(
      `/admin/resources/free-ebooks/categories/${id}`,
      token(),
    ),
};

export const adminFreeTools = {
  getPage: () =>
    apiGet<AdminFreeToolsPage>(
      "/admin/resources/free-tools-and-techniques/page",
      token(),
    ),
  updatePage: (data: {
    heroJson?: unknown;
    explorerJson?: unknown;
    ctaJson?: unknown;
    webinarsStripJson?: unknown;
    comingSoonJson?: unknown;
  }) =>
    apiPatch<AdminFreeToolsPage>(
      "/admin/resources/free-tools-and-techniques/page",
      data,
      token(),
    ),
  listCategories: () =>
    apiGet<AdminFreeToolCategory[]>(
      "/admin/resources/free-tools-and-techniques/categories",
      token(),
    ),
  createCategory: (data: {
    label: string;
    slug?: string;
    iconKey?: string | null;
    iconMediaId?: string | null;
    tone?: string;
    order?: number;
  }) =>
    apiPost<AdminFreeToolCategory>(
      "/admin/resources/free-tools-and-techniques/categories",
      data,
      token(),
    ),
  updateCategory: (
    id: string,
    data: {
      label?: string;
      slug?: string;
      iconKey?: string | null;
      iconMediaId?: string | null;
      tone?: string;
      order?: number;
    },
  ) =>
    apiPatch<AdminFreeToolCategory>(
      `/admin/resources/free-tools-and-techniques/categories/${id}`,
      data,
      token(),
    ),
  deleteCategory: (id: string) =>
    apiDelete<{ deleted: boolean }>(
      `/admin/resources/free-tools-and-techniques/categories/${id}`,
      token(),
    ),
};

export const adminReferenceBooks = {
  getPage: () =>
    apiGet<AdminReferenceBooksPage>(
      "/admin/resources/reference-books/page",
      token(),
    ),
  updatePage: (data: {
    heroJson?: unknown;
    explorerJson?: unknown;
    ctaJson?: unknown;
    webinarsStripJson?: unknown;
    comingSoonJson?: unknown;
  }) =>
    apiPatch<AdminReferenceBooksPage>(
      "/admin/resources/reference-books/page",
      data,
      token(),
    ),
  listCategories: () =>
    apiGet<AdminReferenceBookCategory[]>(
      "/admin/resources/reference-books/categories",
      token(),
    ),
  createCategory: (data: {
    label: string;
    slug?: string;
    iconKey?: string | null;
    iconMediaId?: string | null;
    tone?: string;
    order?: number;
  }) =>
    apiPost<AdminReferenceBookCategory>(
      "/admin/resources/reference-books/categories",
      data,
      token(),
    ),
  updateCategory: (
    id: string,
    data: {
      label?: string;
      slug?: string;
      iconKey?: string | null;
      iconMediaId?: string | null;
      tone?: string;
      order?: number;
    },
  ) =>
    apiPatch<AdminReferenceBookCategory>(
      `/admin/resources/reference-books/categories/${id}`,
      data,
      token(),
    ),
  deleteCategory: (id: string) =>
    apiDelete<{ deleted: boolean }>(
      `/admin/resources/reference-books/categories/${id}`,
      token(),
    ),
};

export type AdminPodcastsPage = {
  id: string;
  heroJson?: unknown;
  explorerJson?: unknown;
  ctaJson?: unknown;
  seoId?: string | null;
  seo?: unknown;
} & Record<string, unknown>;

export type AdminPodcastCategory = {
  id: string;
  slug: string;
  label: string;
  iconKey?: string | null;
  iconMediaId?: string | null;
  iconUrl?: string | null;
  tone: string;
  order: number;
  podcastCount?: number;
};

export const adminPodcasts = {
  getPage: () =>
    apiGet<AdminPodcastsPage>(
      "/admin/resources/podcasts/page",
      token(),
    ),
  updatePage: (data: {
    heroJson?: unknown;
    explorerJson?: unknown;
    ctaJson?: unknown;
    comingSoonJson?: unknown;
  }) =>
    apiPatch<AdminPodcastsPage>(
      "/admin/resources/podcasts/page",
      data,
      token(),
    ),
  listCategories: () =>
    apiGet<AdminPodcastCategory[]>(
      "/admin/resources/podcasts/categories",
      token(),
    ),
  createCategory: (data: {
    label: string;
    slug?: string;
    iconKey?: string | null;
    iconMediaId?: string | null;
    tone?: string;
    order?: number;
  }) =>
    apiPost<AdminPodcastCategory>(
      "/admin/resources/podcasts/categories",
      data,
      token(),
    ),
  updateCategory: (
    id: string,
    data: {
      label?: string;
      slug?: string;
      iconKey?: string | null;
      iconMediaId?: string | null;
      tone?: string;
      order?: number;
    },
  ) =>
    apiPatch<AdminPodcastCategory>(
      `/admin/resources/podcasts/categories/${id}`,
      data,
      token(),
    ),
  deleteCategory: (id: string) =>
    apiDelete<{ deleted: boolean }>(
      `/admin/resources/podcasts/categories/${id}`,
      token(),
    ),
};

export type AdminPlacementsPage = {
  id: string;
  heroJson?: unknown;
  whyJson?: unknown;
  storiesSectionJson?: unknown;
  partnersSectionJson?: unknown;
  ctaJson?: unknown;
  webinarsStripJson?: unknown;
  seoId?: string | null;
  seo?: unknown;
} & Record<string, unknown>;

export type AdminPlacementPartner = {
  id: string;
  name: string;
  logoMediaId?: string | null;
  logoUrl?: string | null;
  order: number;
};

export const adminPlacements = {
  getPage: () =>
    apiGet<AdminPlacementsPage>("/admin/resources/placements/page", token()),
  updatePage: (data: {
    heroJson?: unknown;
    whyJson?: unknown;
    storiesSectionJson?: unknown;
    partnersSectionJson?: unknown;
    ctaJson?: unknown;
    webinarsStripJson?: unknown;
    comingSoonJson?: unknown;
  }) =>
    apiPatch<AdminPlacementsPage>(
      "/admin/resources/placements/page",
      data,
      token(),
    ),
  listPartners: () =>
    apiGet<AdminPlacementPartner[]>(
      "/admin/resources/placements/partners",
      token(),
    ),
  createPartner: (data: {
    name: string;
    logoMediaId?: string | null;
    order?: number;
  }) =>
    apiPost<AdminPlacementPartner>(
      "/admin/resources/placements/partners",
      data,
      token(),
    ),
  updatePartner: (
    id: string,
    data: { name?: string; logoMediaId?: string | null; order?: number },
  ) =>
    apiPatch<AdminPlacementPartner>(
      `/admin/resources/placements/partners/${id}`,
      data,
      token(),
    ),
  deletePartner: (id: string) =>
    apiDelete<{ deleted: boolean }>(
      `/admin/resources/placements/partners/${id}`,
      token(),
    ),
};

export type AdminMeetupsPage = {
  id: string;
  heroJson?: unknown;
  whyJson?: unknown;
  upcomingSectionJson?: unknown;
  highlightsSectionJson?: unknown;
  ctaJson?: unknown;
  webinarsStripJson?: unknown;
  seoId?: string | null;
  seo?: unknown;
} & Record<string, unknown>;

export const adminMeetups = {
  getPage: () =>
    apiGet<AdminMeetupsPage>("/admin/resources/meetups/page", token()),
  updatePage: (data: {
    heroJson?: unknown;
    whyJson?: unknown;
    upcomingSectionJson?: unknown;
    highlightsSectionJson?: unknown;
    ctaJson?: unknown;
    webinarsStripJson?: unknown;
    comingSoonJson?: unknown;
  }) =>
    apiPatch<AdminMeetupsPage>("/admin/resources/meetups/page", data, token()),
};

export type AdminWebinarsPage = {
  id: string;
  heroJson?: unknown;
  whyJson?: unknown;
  upcomingSectionJson?: unknown;
  ctaJson?: unknown;
  seoId?: string | null;
  seo?: unknown;
} & Record<string, unknown>;

export const adminWebinars = {
  getPage: () =>
    apiGet<AdminWebinarsPage>("/admin/resources/webinars/page", token()),
  updatePage: (data: {
    heroJson?: unknown;
    whyJson?: unknown;
    upcomingSectionJson?: unknown;
    ctaJson?: unknown;
    comingSoonJson?: unknown;
  }) =>
    apiPatch<AdminWebinarsPage>(
      "/admin/resources/webinars/page",
      data,
      token(),
    ),
};

export type AdminInterviewQuestionsPage = {
  id: string;
  heroJson?: unknown;
  ctaJson?: unknown;
  seoId?: string | null;
  seo?: unknown;
} & Record<string, unknown>;

export type AdminInterviewQuestionCategory = {
  id: string;
  slug: string;
  label: string;
  iconKey?: string | null;
  tone: string;
  order: number;
  guideCount?: number;
};

export const adminInterviewQuestions = {
  getPage: () =>
    apiGet<AdminInterviewQuestionsPage>(
      "/admin/resources/interview-questions/page",
      token(),
    ),
  updatePage: (data: {
    heroJson?: unknown;
    ctaJson?: unknown;
    comingSoonJson?: unknown;
  }) =>
    apiPatch<AdminInterviewQuestionsPage>(
      "/admin/resources/interview-questions/page",
      data,
      token(),
    ),
  listCategories: () =>
    apiGet<AdminInterviewQuestionCategory[]>(
      "/admin/resources/interview-questions/categories",
      token(),
    ),
  createCategory: (data: {
    label: string;
    slug?: string;
    iconKey?: string | null;
    tone?: string;
    order?: number;
  }) =>
    apiPost<AdminInterviewQuestionCategory>(
      "/admin/resources/interview-questions/categories",
      data,
      token(),
    ),
  updateCategory: (
    id: string,
    data: {
      label?: string;
      slug?: string;
      iconKey?: string | null;
      tone?: string;
      order?: number;
    },
  ) =>
    apiPatch<AdminInterviewQuestionCategory>(
      `/admin/resources/interview-questions/categories/${id}`,
      data,
      token(),
    ),
  deleteCategory: (id: string) =>
    apiDelete<{ deleted: boolean }>(
      `/admin/resources/interview-questions/categories/${id}`,
      token(),
    ),
};

export type AdminPracticeExamsPage = {
  id: string;
  heroJson?: unknown;
  benefitsJson?: unknown;
  ctaJson?: unknown;
  seoId?: string | null;
  seo?: unknown;
} & Record<string, unknown>;

export type AdminPracticeExamCategory = {
  id: string;
  slug: string;
  label: string;
  iconKey?: string | null;
  tone: string;
  order: number;
  examCount?: number;
};

export const adminPracticeExams = {
  getPage: () =>
    apiGet<AdminPracticeExamsPage>(
      "/admin/resources/practice-exams/page",
      token(),
    ),
  updatePage: (data: {
    heroJson?: unknown;
    benefitsJson?: unknown;
    ctaJson?: unknown;
    comingSoonJson?: unknown;
  }) =>
    apiPatch<AdminPracticeExamsPage>(
      "/admin/resources/practice-exams/page",
      data,
      token(),
    ),
  listCategories: () =>
    apiGet<AdminPracticeExamCategory[]>(
      "/admin/resources/practice-exams/categories",
      token(),
    ),
  createCategory: (data: {
    label: string;
    slug?: string;
    iconKey?: string | null;
    tone?: string;
    order?: number;
  }) =>
    apiPost<AdminPracticeExamCategory>(
      "/admin/resources/practice-exams/categories",
      data,
      token(),
    ),
  updateCategory: (
    id: string,
    data: {
      label?: string;
      slug?: string;
      iconKey?: string | null;
      tone?: string;
      order?: number;
    },
  ) =>
    apiPatch<AdminPracticeExamCategory>(
      `/admin/resources/practice-exams/categories/${id}`,
      data,
      token(),
    ),
  deleteCategory: (id: string) =>
    apiDelete<{ deleted: boolean }>(
      `/admin/resources/practice-exams/categories/${id}`,
      token(),
    ),
};

export type AdminInterviewQaItem = {
  id: string;
  guideId: string;
  question: string;
  answer: string;
  level: "beginner" | "advanced";
  order: number;
};
export type AdminPracticeQuestion = {
  id: string;
  seriesId: string;
  prompt: string;
  optionsJson: { id: string; label: string }[];
  correctOptionId: string;
  explanation?: string | null;
  order: number;
};
export type AdminPracticeSeries = {
  id: string;
  examId: string;
  title: string;
  rating?: number | null;
  enrolledLabel?: string | null;
  durationMins?: number | null;
  language?: string | null;
  order: number;
  questions?: AdminPracticeQuestion[];
};

export const adminResourceNested = {
  addInterviewQa: (guideId: string, data: Partial<AdminInterviewQaItem>) =>
    apiPost<AdminInterviewQaItem>(
      `/admin/resources/interview-questions/${guideId}/qa`,
      data,
      token(),
    ),
  updateInterviewQa: (
    guideId: string,
    qaId: string,
    data: Partial<AdminInterviewQaItem>,
  ) =>
    apiPatch<AdminInterviewQaItem>(
      `/admin/resources/interview-questions/${guideId}/qa/${qaId}`,
      data,
      token(),
    ),
  removeInterviewQa: (guideId: string, qaId: string) =>
    apiDelete<{ deleted: boolean }>(
      `/admin/resources/interview-questions/${guideId}/qa/${qaId}`,
      token(),
    ),
  addPracticeSeries: (examId: string, data: Partial<AdminPracticeSeries>) =>
    apiPost<AdminPracticeSeries>(
      `/admin/resources/practice-exams/${examId}/series`,
      data,
      token(),
    ),
  updatePracticeSeries: (
    examId: string,
    seriesId: string,
    data: Partial<AdminPracticeSeries>,
  ) =>
    apiPatch<AdminPracticeSeries>(
      `/admin/resources/practice-exams/${examId}/series/${seriesId}`,
      data,
      token(),
    ),
  removePracticeSeries: (examId: string, seriesId: string) =>
    apiDelete<{ deleted: boolean }>(
      `/admin/resources/practice-exams/${examId}/series/${seriesId}`,
      token(),
    ),
  addPracticeQuestion: (
    examId: string,
    seriesId: string,
    data: Partial<AdminPracticeQuestion>,
  ) =>
    apiPost<AdminPracticeQuestion>(
      `/admin/resources/practice-exams/${examId}/series/${seriesId}/questions`,
      data,
      token(),
    ),
  updatePracticeQuestion: (
    examId: string,
    seriesId: string,
    questionId: string,
    data: Partial<AdminPracticeQuestion>,
  ) =>
    apiPatch<AdminPracticeQuestion>(
      `/admin/resources/practice-exams/${examId}/series/${seriesId}/questions/${questionId}`,
      data,
      token(),
    ),
  removePracticeQuestion: (
    examId: string,
    seriesId: string,
    questionId: string,
  ) =>
    apiDelete<{ deleted: boolean }>(
      `/admin/resources/practice-exams/${examId}/series/${seriesId}/questions/${questionId}`,
      token(),
    ),
};

// ---- Home module ----

export const adminHome = {
  getHero: () => apiGet<AdminHomeHero>("/admin/home/hero", token()),
  updateHero: (
    id: string,
    data: Partial<AdminHomeHero> & { version: number },
  ) => apiPatch<AdminHomeHero>(`/admin/home/hero/${id}`, data, token()),
  getWhoWeAre: () =>
    apiGet<AdminHomeWhoWeAre>("/admin/home/who-we-are", token()),
  updateWhoWeAre: (
    id: string,
    data: Partial<AdminHomeWhoWeAre> & { version: number },
  ) =>
    apiPatch<AdminHomeWhoWeAre>(`/admin/home/who-we-are/${id}`, data, token()),
  listCollection: <T = Record<string, unknown>>(
    collection: string,
    opts?: { trashed?: boolean; page?: number; pageSize?: number },
  ) =>
    apiGetList<T>(
      `/admin/home/${collection}${qs({
        trashed: opts?.trashed ? "true" : undefined,
        page: opts?.page,
        pageSize: opts?.pageSize,
      })}`,
      token(),
    ),
  createCollectionItem: <T = Record<string, unknown>>(
    collection: string,
    data: Partial<T>,
  ) => apiPost<T>(`/admin/home/${collection}`, data, token()),
  updateCollectionItem: <T = Record<string, unknown>>(
    collection: string,
    id: string,
    data: Partial<T>,
  ) => apiPatch<T>(`/admin/home/${collection}/${id}`, data, token()),
  softDeleteCollectionItem: (collection: string, id: string) =>
    apiDelete(`/admin/home/${collection}/${id}`, token()),
  restoreCollectionItem: <T = Record<string, unknown>>(
    collection: string,
    id: string,
  ) =>
    apiPost<T>(`/admin/home/${collection}/${id}/restore`, undefined, token()),
  permanentDeleteCollectionItem: (collection: string, id: string) =>
    apiDelete(`/admin/home/${collection}/${id}/permanent`, token()),
};

// ---- Media ----

export type AdminMediaUsage = {
  entityType: string;
  entityId: string;
  label: string;
  field: string;
  adminPath?: string | null;
  publicPath?: string | null;
  current?: boolean;
  liveOnWeb?: boolean;
  /** Legacy aliases — kept for older API payloads. */
  model?: string;
  id?: string;
};

export type AdminMediaAsset = {
  id: string;
  url: string;
  thumbnailUrl?: string | null;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  folder: string;
  altText?: string | null;
  width?: number | null;
  height?: number | null;
  createdAt: string;
  deletedAt?: string | null;
  /** Number of current CMS references (populated on list). */
  usageCount?: number;
  inUse?: boolean;
  /** True when a published public page currently shows this file. */
  liveOnWeb?: boolean;
  /** References on trashed / replaced records. */
  formerUsageCount?: number;
  /** Raw backend fields (optional — present when API returns unmapped Prisma rows). */
  cloudfrontUrl?: string;
  cloudfrontUrlThumb?: string | null;
  alt?: string | null;
  size?: number;
  s3Key?: string;
};

function normalizeMediaAsset(
  raw: AdminMediaAsset & Record<string, unknown>,
): AdminMediaAsset {
  const url = (raw.url || raw.cloudfrontUrl || "") as string;
  const thumbnailUrl = (raw.thumbnailUrl ||
    raw.cloudfrontUrlThumb ||
    url ||
    null) as string | null;
  const fileName =
    (raw.fileName as string) ||
    (typeof raw.s3Key === "string" ? raw.s3Key.split("/").pop() : "") ||
    raw.id;
  return {
    ...raw,
    url,
    thumbnailUrl,
    fileName,
    altText: (raw.altText ?? raw.alt ?? null) as string | null,
    sizeBytes: (raw.sizeBytes ?? raw.size ?? 0) as number,
    folder: (raw.folder as string) || "temp",
  };
}

export const adminMedia = {
  list: async (params?: {
    page?: number;
    pageSize?: number;
    folder?: string;
    includeDeleted?: boolean;
    search?: string;
  }) => {
    const res = await apiGetList<AdminMediaAsset>(
      `/admin/media${qs({
        page: params?.page,
        pageSize: params?.pageSize,
        folder: params?.folder,
        search: params?.search,
        trashed: params?.includeDeleted ? "true" : undefined,
      })}`,
      token(),
    );
    return {
      ...res,
      items: res.items.map((item) =>
        normalizeMediaAsset(item as AdminMediaAsset & Record<string, unknown>),
      ),
    };
  },
  usage: (id: string) =>
    apiGet<AdminMediaUsage[]>(`/admin/media/${id}/usage`, token()),
  upload: async (file: File, folder: string, altText?: string) => {
    function buildForm() {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", folder);
      if (altText) form.append("alt", altText);
      return form;
    }

    async function post(accessToken: string | undefined) {
      return fetch(`${resolveApiBase()}/admin/media/upload`, {
        method: "POST",
        body: buildForm(),
        cache: "no-store",
        credentials: "include",
        headers: accessToken
          ? { Authorization: `Bearer ${accessToken}` }
          : undefined,
      });
    }

    let res = await post(token());
    if (res.status === 401) {
      try {
        const { refreshSessionOnce, getAccessToken } =
          await import("@/lib/auth-session");
        await refreshSessionOnce();
        res = await post(getAccessToken() ?? undefined);
      } catch {
        // fall through
      }
    }
    const json = await res.json();
    if (!res.ok || json.success === false)
      throw new Error(json?.error?.message ?? "Upload failed");
    return normalizeMediaAsset(
      json.data as AdminMediaAsset & Record<string, unknown>,
    );
  },
  uploadLarge: async (file: File, folder: string, altText?: string) => {
    function buildForm() {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", folder);
      if (altText) form.append("alt", altText);
      return form;
    }

    async function post(accessToken: string | undefined) {
      return fetch(`${resolveApiBase()}/admin/media/upload/media`, {
        method: "POST",
        body: buildForm(),
        cache: "no-store",
        credentials: "include",
        headers: accessToken
          ? { Authorization: `Bearer ${accessToken}` }
          : undefined,
      });
    }

    let res = await post(token());
    if (res.status === 401) {
      try {
        const { refreshSessionOnce, getAccessToken } =
          await import("@/lib/auth-session");
        await refreshSessionOnce();
        res = await post(getAccessToken() ?? undefined);
      } catch {
        // fall through
      }
    }
    const json = await res.json();
    if (!res.ok || json.success === false)
      throw new Error(json?.error?.message ?? "Upload failed");
    return normalizeMediaAsset(
      json.data as AdminMediaAsset & Record<string, unknown>,
    );
  },
  rename: async (id: string, data: { fileName?: string; altText?: string }) => {
    const updated = await apiPatch<AdminMediaAsset>(
      `/admin/media/${id}`,
      { alt: data.altText },
      token(),
    );
    return normalizeMediaAsset(
      updated as AdminMediaAsset & Record<string, unknown>,
    );
  },
  softDelete: async (id: string) => {
    const updated = await apiDelete<AdminMediaAsset>(
      `/admin/media/${id}`,
      token(),
    );
    return normalizeMediaAsset(
      updated as AdminMediaAsset & Record<string, unknown>,
    );
  },
  restore: async (id: string) => {
    const updated = await apiPost<AdminMediaAsset>(
      `/admin/media/${id}/restore`,
      undefined,
      token(),
    );
    return normalizeMediaAsset(
      updated as AdminMediaAsset & Record<string, unknown>,
    );
  },
  permanentDelete: (id: string) =>
    apiDelete<{ deleted: boolean }>(`/admin/media/${id}/permanent`, token()),
};

function resolveApiBase() {
  return getApiBaseUrl();
}

// ---- Leads ----

export type AdminLead = {
  id: string;
  source: string;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  message?: string | null;
  payloadJson?: Record<string, unknown> | null;
  relatedEntityType?: string | null;
  relatedEntityId?: string | null;
  handledAt?: string | null;
  createdAt: string;
  updatedAt?: string;
  deletedAt?: string | null;
} & Record<string, unknown>;

export const adminLeads = {
  list: (params?: {
    page?: number;
    pageSize?: number;
    source?: string;
    handled?: boolean;
    /** ISO date — only leads created on/after this instant. */
    createdAfter?: string;
    includeDeleted?: boolean;
  }) => apiGetList<AdminLead>(`/admin/leads${qs(params)}`, token()),
  get: (id: string) => apiGet<AdminLead>(`/admin/leads/${id}`, token()),
  markHandled: (id: string) =>
    apiPost<AdminLead>(`/admin/leads/${id}/handled`, undefined, token()),
  markUnhandled: (id: string) =>
    apiPost<AdminLead>(`/admin/leads/${id}/unhandled`, undefined, token()),
  remove: (id: string) =>
    apiDelete<{ deleted: boolean; id: string }>(`/admin/leads/${id}`, token()),
  restore: (id: string) =>
    apiPost<AdminLead>(`/admin/leads/${id}/restore`, undefined, token()),
  permanentDelete: (id: string) =>
    apiDelete<{ deleted: boolean; id: string }>(
      `/admin/leads/${id}/permanent`,
      token(),
    ),
};

// ---- Orders / Certificates ----

export type AdminOrder = {
  id: string;
  userId: string;
  itemType: string;
  itemId: string;
  status: string;
  amount: number;
  currency: string;
  createdAt: string;
  quantity?: number;
  unitPrice?: number | null;
  originalUnitPrice?: number | null;
  originalSubtotal?: number | null;
  earlyBirdActive?: boolean | null;
  earlyBirdDiscount?: number | null;
  subtotal?: number | null;
  taxableAmount?: number | null;
  taxAmount?: number | null;
  gstRate?: number | null;
  sacCode?: string | null;
  discountAmount?: number | null;
  couponCode?: string | null;
  batchId?: string | null;
  invoiceNumber?: string | null;
  customerGstin?: string | null;
  companyName?: string | null;
  gatewayProvider?: string | null;
  gatewayRefId?: string | null;
  courseTitle?: string | null;
  categoryName?: string | null;
  batchLabel?: string | null;
  timeRange?: string | null;
  modeLabel?: string | null;
  batchTypeLabel?: string | null;
  trainerName?: string | null;
  startDate?: string | null;
  deletedAt?: string | null;
  user?: {
    id: string;
    email: string;
    name?: string | null;
    phone?: string | null;
    company?: string | null;
  } | null;
} & Record<string, unknown>;

export const adminOrders = {
  list: (params?: {
    page?: number;
    pageSize?: number;
    status?: string;
    createdAfter?: string;
    trashed?: boolean;
    includeDeleted?: boolean;
  }) => apiGetList<AdminOrder>(`/admin/orders${qs(params)}`, token()),
  get: (id: string) => apiGet<AdminOrder>(`/admin/orders/${id}`, token()),
  remove: (id: string) =>
    apiDelete<{ deleted: boolean; id: string }>(`/admin/orders/${id}`, token()),
  restore: (id: string) =>
    apiPost<AdminOrder>(`/admin/orders/${id}/restore`, undefined, token()),
  permanentDelete: (id: string) =>
    apiDelete<{ deleted: boolean; id: string }>(
      `/admin/orders/${id}/permanent`,
      token(),
    ),
  invoiceUrl: (id: string) => `${getApiBaseUrl()}/admin/orders/${id}/invoice`,
};

export type AdminCertificate = {
  id: string;
  certificateNumber: string;
  userId: string;
  enrollmentId?: string | null;
  courseId?: string | null;
  title?: string | null;
  mediaId?: string | null;
  downloadUrl?: string | null;
  issuedAt: string;
  user?: { id: string; name?: string | null; email?: string | null } | null;
  course?: { id: string; title?: string | null; slug?: string | null } | null;
} & Record<string, unknown>;

export const adminCertificates = {
  list: (params?: { page?: number; pageSize?: number }) =>
    apiGetList<AdminCertificate>(`/admin/certificates${qs(params)}`, token()),
  issue: (enrollmentId: string) =>
    apiPost<AdminCertificate>(
      `/admin/certificates/enrollments/${enrollmentId}/issue`,
      undefined,
      token(),
    ),
  /** Assign an already-uploaded media library asset to a user. */
  assign: (data: {
    userId: string;
    title: string;
    mediaId: string;
    courseId?: string | null;
  }) => apiPost<AdminCertificate>("/admin/certificates/assign", data, token()),
};

// ---- SEO ----

export type StructuredDataType =
  | "ORGANIZATION"
  | "COURSE"
  | "ARTICLE"
  | "FAQ_PAGE"
  | "BREADCRUMB_LIST"
  | "EVENT"
  | "LOCAL_BUSINESS";

export type AdminSeoMeta = {
  id: string;
  title?: string | null;
  description?: string | null;
  keywordsJson?: string[] | null;
  canonicalUrl?: string | null;
  robotsIndex?: boolean;
  robotsFollow?: boolean;
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogImageId?: string | null;
  /** Resolved CloudFront URL (read-only from API). */
  ogImageUrl?: string | null;
  ogType?: string | null;
  twitterCard?: string | null;
  twitterTitle?: string | null;
  twitterDescription?: string | null;
  twitterImageId?: string | null;
  /** Resolved CloudFront URL (read-only from API). */
  twitterImageUrl?: string | null;
  structuredDataType?: StructuredDataType | null;
  structuredDataJson?: Record<string, unknown> | null;
};

export const adminSeo = {
  getForEntity: (entityType: string, entityId: string) =>
    apiGet<AdminSeoMeta | null>(
      `/admin/seo/${entityType}/${entityId}`,
      token(),
    ),
  updateForEntity: (
    entityType: string,
    entityId: string,
    data: Partial<AdminSeoMeta>,
  ) =>
    apiPatch<AdminSeoMeta>(
      `/admin/seo/${entityType}/${entityId}`,
      data,
      token(),
    ),
};

// ---- Settings / Social Links ----

/** `/admin/settings` returns a flat key→value map (SiteSetting is a k/v store, not a list). */
export type AdminSiteSettingsMap = Record<string, unknown>;
export type AdminSocialLink = {
  id: string;
  label: string;
  href: string;
  icon?: string | null;
  order: number;
};

export const adminSettings = {
  list: () => apiGet<AdminSiteSettingsMap>("/admin/settings", token()),
  upsert: (key: string, value: unknown) =>
    apiPut<{ id: string; key: string; value: unknown }>(
      `/admin/settings/${key}`,
      { value },
      token(),
    ),
  listSocial: () =>
    apiGet<AdminSocialLink[]>("/admin/settings/social-links", token()),
  createSocial: (data: {
    label: string;
    href: string;
    icon?: string;
    order?: number;
  }) => apiPost<AdminSocialLink>("/admin/settings/social-links", data, token()),
  updateSocial: (id: string, data: Partial<AdminSocialLink>) =>
    apiPatch<AdminSocialLink>(
      `/admin/settings/social-links/${id}`,
      data,
      token(),
    ),
  deleteSocial: (id: string) =>
    apiDelete<{ deleted: boolean }>(
      `/admin/settings/social-links/${id}`,
      token(),
    ),
};

// ---- Users / Admins / Audit Logs / Dashboard ----

export type AdminUserRow = {
  id: string;
  name: string | null;
  email: string;
  role: "SUPER_ADMIN" | "VIEW_ADMIN" | "USER";
  phone?: string | null;
  company?: string | null;
  jobTitle?: string | null;
  deletedAt?: string | null;
  createdAt: string;
  isDefaultAdmin?: boolean;
};

export const adminUsers = {
  list: (params?: {
    page?: number;
    pageSize?: number;
    search?: string;
    status?: "active" | "deactivated" | "all";
    role?: "USER" | "VIEW_ADMIN" | "SUPER_ADMIN" | "ALL";
  }) => apiGetList<AdminUserRow>(`/admin/users${qs(params)}`, token()),
  get: (id: string) => apiGet<AdminUserRow>(`/admin/users/${id}`, token()),
  requestOtp: (data: { email: string; name?: string }) =>
    apiPost<{
      exists: boolean;
      email: string;
      expiresInMinutes?: number;
      resendCooldownSeconds?: number;
      user?: {
        id: string;
        name: string | null;
        email: string;
        phone?: string | null;
        company?: string | null;
        jobTitle?: string | null;
      };
    }>(
      "/admin/users/request-otp",
      data,
      token(),
    ),
  create: (data: {
    name: string;
    email: string;
    phone?: string;
    company?: string;
    jobTitle?: string;
    courseId: string;
    batchId?: string;
    customPrice?: number | null;
    otp?: string;
  }) => apiPost<AdminUserRow>("/admin/users", data, token()),
  deactivate: (id: string) =>
    apiPost<AdminUserRow>(`/admin/users/${id}/deactivate`, undefined, token()),
  reactivate: (id: string) =>
    apiPost<AdminUserRow>(`/admin/users/${id}/reactivate`, undefined, token()),
  permanentlyDelete: (id: string) =>
    apiDelete<{ deleted: boolean; id: string }>(`/admin/users/${id}`, token()),
};

export type AdminSession = {
  id: string;
  userAgent?: string | null;
  ip?: string | null;
  createdAt: string;
  expiresAt: string;
};

export const adminAdmins = {
  list: () => apiGet<AdminUserRow[]>("/admin/admins", token()),
  create: (data: {
    name: string;
    email: string;
    role: "SUPER_ADMIN" | "VIEW_ADMIN";
  }) => apiPost<AdminUserRow>("/admin/admins", data, token()),
  updateRole: (id: string, role: "SUPER_ADMIN" | "VIEW_ADMIN") =>
    apiPatch<AdminUserRow>(`/admin/admins/${id}/role`, { role }, token()),
  setDefault: (id: string, isDefaultAdmin: boolean) =>
    apiPatch<AdminUserRow>(
      `/admin/admins/${id}/default`,
      { isDefaultAdmin },
      token(),
    ),
  remove: (id: string) =>
    apiDelete<{ deleted: boolean; id: string }>(`/admin/admins/${id}`, token()),
  revoke: (id: string) =>
    apiPost<AdminUserRow>(`/admin/admins/${id}/revoke`, undefined, token()),
  deactivate: (id: string) =>
    apiPost<AdminUserRow>(`/admin/admins/${id}/deactivate`, undefined, token()),
  sessions: (id: string) =>
    apiGet<AdminSession[]>(`/admin/admins/${id}/sessions`, token()),
  revokeSessions: (id: string) =>
    apiPost<{ revoked: boolean }>(
      `/admin/admins/${id}/sessions/revoke`,
      undefined,
      token(),
    ),
};

/** Self-service — the CURRENTLY signed-in admin's own sessions (`/auth/sessions`, any role). */
export const adminMySessions = {
  list: () => apiGet<AdminSession[]>("/auth/sessions", token()),
  revoke: (id: string) =>
    apiDelete<{ revoked: boolean }>(`/auth/sessions/${id}`, token()),
  revokeAll: () =>
    apiPost<{ revoked: boolean }>(
      "/auth/sessions/revoke-all",
      undefined,
      token(),
    ),
};

export type AdminAuditLog = {
  id: string;
  actorId: string;
  actorEmail?: string | null;
  actorRole?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  diffJson?: Record<string, unknown> | null;
  ip?: string | null;
  createdAt: string;
};

export const adminAuditLogs = {
  list: (params?: { page?: number; pageSize?: number }) =>
    apiGetList<AdminAuditLog>(`/admin/audit-logs${qs(params)}`, token()),
};

export type AdminDashboardStats = {
  categories: number;
  courses: number;
  publishedCourses: number;
  blogPosts: number;
  resources: number;
  users: number;
  unhandledLeads: number;
  pendingOrders: number;
  totalRevenue: number;
};

export const adminDashboard = {
  stats: () => apiGet<AdminDashboardStats>("/admin/dashboard/stats", token()),
  activity: () => apiGet<AdminAuditLog[]>("/admin/dashboard/activity", token()),
  recentLeads: () => apiGet<AdminLead[]>("/admin/dashboard/leads", token()),
};

// ---- Shared content-entity shapes (kept intentionally loose — backend is the source of truth) ----

export type AdminHomeHero = { id: string; version: number } & Record<
  string,
  unknown
>;
export type AdminHomeWhoWeAre = { id: string; version: number } & Record<
  string,
  unknown
>;

export type AdminCategory = {
  id: string;
  slug: string;
  name: string;
  status: ContentStatus;
  version: number;
  deletedAt?: string | null;
  updatedAt: string;
  courseCount?: number;
  _count?: { courses?: number };
} & Record<string, unknown>;

export type AdminCourse = {
  id: string;
  slug: string;
  title: string;
  status: ContentStatus;
  categoryId: string;
  version: number;
  deletedAt?: string | null;
  updatedAt: string;
  price?: number | string | null;
  originalPrice?: number | string | null;
  trainingDuration?: string | null;
  category?: AdminCategory | null;
  contentJson?: unknown;
  batches?: AdminCourseBatch[];
  faqs?: AdminCourseFaq[];
  isDraftSlug?: boolean;
} & Record<string, unknown>;

export type AdminBlogPost = {
  id: string;
  slug: string;
  title: string;
  status: ContentStatus;
  authorId: string;
  topicId?: string | null;
  version: number;
  deletedAt?: string | null;
  updatedAt: string;
} & Record<string, unknown>;

export type AdminResourceItem = {
  id: string;
  slug: string;
  title: string;
  name?: string;
  status: ContentStatus;
  version: number;
  deletedAt?: string | null;
  updatedAt: string;
  qaItems?: AdminInterviewQaItem[];
  series?: AdminPracticeSeries[];
} & Record<string, unknown>;

export const adminCoupons = {
  list: (params?: { search?: string; status?: string; page?: number; pageSize?: number }) => {
    const q = new URLSearchParams();
    if (params?.search) q.set("search", params.search);
    if (params?.status && params.status !== "ALL") q.set("status", params.status);
    if (params?.page) q.set("page", String(params.page));
    if (params?.pageSize) q.set("pageSize", String(params.pageSize));
    const qs = q.toString();
    return apiGet<ListCouponsResponse>(`/admin/coupons${qs ? `?${qs}` : ""}`, token());
  },
  get: (id: string) => apiGet<CouponItem>(`/admin/coupons/${id}`, token()),
  create: (data: Partial<CouponFormInput>) => apiPost<CouponItem>("/admin/coupons", data, token()),
  update: (id: string, data: Partial<CouponFormInput>) => apiPatch<CouponItem>(`/admin/coupons/${id}`, data, token()),
  delete: (id: string) => apiDelete<{ success: boolean; id: string }>(`/admin/coupons/${id}`, token()),
  toggleActive: (id: string, isActive: boolean) =>
    apiPatch<{ success: boolean; id: string; isActive: boolean }>(`/admin/coupons/${id}/toggle`, { isActive }, token()),
  getTopbarSetting: () => apiGet<unknown>("/admin/coupons/topbar/setting", token()),
  updateTopbarSetting: (data: unknown) => apiPut<unknown>("/admin/coupons/topbar/setting", data, token()),
};

