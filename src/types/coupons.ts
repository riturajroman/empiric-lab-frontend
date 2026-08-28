export type CouponDiscountType = "PERCENTAGE" | "FIXED";
export type CouponScopeType = "ALL" | "CATEGORY" | "COURSE";
export type CouponStatus = "ALL" | "ACTIVE" | "SCHEDULED" | "EXPIRED" | "LIMIT_REACHED" | "DISABLED";

export type CouponItem = {
  id: string;
  code: string;
  description?: string | null;
  discountType: CouponDiscountType;
  discountValue: number;
  maxDiscountAmount?: number | null;
  minOrderAmount?: number | null;
  scopeType: CouponScopeType;
  categoryIds: string[];
  categoryNames?: string[];
  courseIds: string[];
  courseTitles?: string[];
  maxUses?: number | null;
  maxUsesPerUser?: number | null;
  usedCount: number;
  startsAt?: string | null;
  expiresAt?: string | null;
  isActive: boolean;
  computedStatus: "ACTIVE" | "SCHEDULED" | "EXPIRED" | "LIMIT_REACHED" | "DISABLED";
  createdAt: string;
  updatedAt: string;
};

export type CouponFormInput = {
  code: string;
  description?: string;
  discountType: CouponDiscountType;
  discountValue: number;
  maxDiscountAmount?: number | null;
  minOrderAmount?: number | null;
  scopeType: CouponScopeType;
  categoryIds: string[];
  courseIds: string[];
  maxUses?: number | null;
  maxUsesPerUser?: number | null;
  startsAt?: string;
  expiresAt?: string;
  isActive: boolean;
};

export type ListCouponsResponse = {
  items: CouponItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};
