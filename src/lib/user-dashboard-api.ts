/**
 * Typed client for the User Dashboard (plan Section 7E) — `/api/v1/dashboard/**`,
 * plus the closely related `/api/v1/orders/mine*`, `/api/v1/certificates/mine`,
 * `/api/v1/certificates/:id`, and the public `/api/v1/courses` list (used by the
 * dashboard's "Browse courses" purchase entry point). Mirrors backend/src/routes.ts
 * 1:1, same pattern as `admin-api.ts`.
 */
import { apiGet, apiPatch, apiPost, apiDelete } from "@/lib/api";
import { getApiBaseUrl } from "@/lib/api-url";
import { getAccessToken } from "@/lib/auth-client";

function token() {
  return getAccessToken() ?? undefined;
}

export type ContentStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export type DashboardCourse = {
  id: string;
  slug: string;
  title: string;
  shortDescription?: string | null;
  trainingDuration?: string | null;
  featuredMediaId?: string | null;
  price?: string | number | null;
  originalPrice?: string | number | null;
  rating?: string | number | null;
  status: ContentStatus;
  categoryId: string;
  category?: { id: string; slug: string; name: string };
};

export type DashboardWebinar = {
  id: string;
  slug: string;
  title: string;
  topic?: string | null;
  scheduledAt?: string | null;
  durationLabel?: string | null;
  speakerName?: string | null;
  speakerRole?: string | null;
  status: ContentStatus;
};

export type DashboardEnrollment = {
  id: string;
  userId: string;
  courseId?: string | null;
  webinarId?: string | null;
  orderId: string;
  enrolledAt: string;
  progress: number;
  completedAt?: string | null;
  deletedAt?: string | null;
  course?: DashboardCourse | null;
  webinar?: DashboardWebinar | null;
};

export type OrderStatus =
  | "PENDING"
  | "PAID"
  | "FAILED"
  | "REFUNDED"
  | "CANCELED";
export type OrderItemType = "COURSE" | "WEBINAR";

export type DashboardOrder = {
  id: string;
  userId: string;
  itemType: OrderItemType;
  itemId: string;
  amount: string | number;
  currency: string;
  status: OrderStatus;
  gatewayProvider?: string | null;
  gatewayRefId?: string | null;
  quantity?: number;
  unitPrice?: string | number | null;
  originalUnitPrice?: string | number | null;
  originalSubtotal?: string | number | null;
  earlyBirdActive?: boolean | null;
  earlyBirdDiscount?: string | number | null;
  subtotal?: string | number | null;
  taxableAmount?: string | number | null;
  taxAmount?: string | number | null;
  gstRate?: number | null;
  noGst?: boolean | null;
  customDiscount?: string | number | null;
  customPrice?: string | number | null;
  assignedByAdmin?: boolean | null;
  sacCode?: string | null;
  batchId?: string | null;
  couponCode?: string | null;
  discountAmount?: string | number | null;
  invoiceNumber?: string | null;
  customerGstin?: string | null;
  companyName?: string | null;
  courseTitle?: string | null;
  categoryName?: string | null;
  batchLabel?: string | null;
  timeRange?: string | null;
  modeLabel?: string | null;
  batchTypeLabel?: string | null;
  trainerName?: string | null;
  startDate?: string | null;
  createdAt: string;
  updatedAt: string;
  enrollments?: DashboardEnrollment[];
};

export type DashboardCertificate = {
  id: string;
  userId: string;
  courseId?: string | null;
  enrollmentId?: string | null;
  title?: string | null;
  certificateNumber: string;
  mediaId?: string | null;
  downloadUrl?: string | null;
  issuedAt: string;
  course?: DashboardCourse;
};

export type DashboardDownload = {
  id: string;
  userId: string;
  mediaAssetId?: string | null;
  resourceType?: string | null;
  resourceId?: string | null;
  type?: string | null;
  downloadedAt: string;
};

export type DashboardOverview = {
  enrolledCourses: number;
  upcomingWebinars: number;
  totalOrders: number;
  certificatesEarned: number;
  recentCourses: DashboardEnrollment[];
};

export type DashboardProfile = {
  id: string;
  email: string;
  role: "SUPER_ADMIN" | "VIEW_ADMIN" | "USER";
  name?: string | null;
  phone?: string | null;
  avatarMediaId?: string | null;
  avatarUrl?: string | null;
  company?: string | null;
  jobTitle?: string | null;
  emailOptIn: boolean;
  createdAt: string;
};

export type DashboardSession = {
  id: string;
  userAgent?: string | null;
  ip?: string | null;
  createdAt: string;
  expiresAt: string;
};

export const userDashboard = {
  overview: () => apiGet<DashboardOverview>("/dashboard/overview", token()),
  courses: () => apiGet<DashboardEnrollment[]>("/dashboard/courses", token()),
  webinars: () => apiGet<DashboardEnrollment[]>("/dashboard/webinars", token()),
  orders: () => apiGet<DashboardOrder[]>("/dashboard/orders", token()),
  downloads: () => apiGet<DashboardDownload[]>("/dashboard/downloads", token()),
  recordDownload: (data: {
    mediaAssetId?: string;
    resourceType?: string;
    resourceId?: string;
    type?: string;
  }) => apiPost<DashboardDownload>("/dashboard/downloads", data, token()),
  getProfile: () => apiGet<DashboardProfile>("/dashboard/profile", token()),
  updateProfile: (
    data: Partial<
      Pick<
        DashboardProfile,
        | "name"
        | "phone"
        | "company"
        | "jobTitle"
        | "emailOptIn"
        | "avatarMediaId"
      >
    >,
  ) => apiPatch<DashboardProfile>("/dashboard/profile", data, token()),
  listSessions: () =>
    apiGet<DashboardSession[]>("/dashboard/sessions", token()),
  revokeSession: (sessionId: string) =>
    apiDelete<{ revoked: boolean }>(
      `/dashboard/sessions/${sessionId}`,
      token(),
    ),
  revokeAllSessions: () =>
    apiPost<{ revoked: boolean }>(
      "/dashboard/sessions/revoke-all",
      undefined,
      token(),
    ),
  /** Instant self-serve soft-delete (policy confirmed) — logs the user out server-side too. */
  deleteAccount: () =>
    apiDelete<{ deleted: boolean }>("/dashboard/account", token()),
};

export const userOrders = {
  mine: () => apiGet<DashboardOrder[]>("/orders/mine", token()),
  get: (id: string) => apiGet<DashboardOrder>(`/orders/mine/${id}`, token()),
  /** Creates the Order row and kicks off payment (Razorpay order, or instant auto-confirm for free items). */
  create: (data: {
    itemType: OrderItemType;
    itemId: string;
    currency?: string;
    quantity?: number;
    batchId?: string;
    couponCode?: string;
    customerGstin?: string;
    companyName?: string;
  }) =>
    apiPost<{
      order: DashboardOrder;
      payment: {
        orderId: string;
        provider: "razorpay" | "free";
        clientPayload: Record<string, unknown>;
        order?: DashboardOrder;
      };
    }>("/orders", data, token()),
  /** Confirms a Razorpay Checkout success — signature is verified server-side. */
  confirm: (
    orderId: string,
    data: {
      razorpayOrderId: string;
      razorpayPaymentId: string;
      razorpaySignature: string;
    },
  ) => apiPost<DashboardOrder>(`/orders/${orderId}/confirm`, data, token()),
  cancel: (orderId: string, data?: Record<string, unknown>) =>
    apiPost<DashboardOrder>(`/orders/${orderId}/cancel`, data ?? {}, token()),
  fail: (orderId: string, data?: Record<string, unknown>) =>
    apiPost<DashboardOrder>(`/orders/${orderId}/fail`, data ?? {}, token()),
  invoiceUrl: (id: string) => `${getApiBaseUrl()}/orders/mine/${id}/invoice`,
};

export const userCertificates = {
  mine: () => apiGet<DashboardCertificate[]>("/certificates/mine", token()),
  get: (id: string) =>
    apiGet<DashboardCertificate>(`/certificates/${id}`, token()),
};

/** Public, dynamic-length course catalog (Section 4) — used by the dashboard's "Browse courses" purchase entry point. Not gated to logged-in users, but only rendered there. */
export const publicCourses = {
  list: () => apiGet<DashboardCourse[]>("/courses"),
};
