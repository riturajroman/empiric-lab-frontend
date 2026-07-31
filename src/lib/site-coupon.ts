export type SiteCoupon = {
  enabled: boolean;
  headline: string;
  message: string;
  ctaLabel: string;
  code: string;
  discountLabel: string;
  /** Percentage off (1–100). Used at checkout. */
  discountPercent: number;
  /** Max successful redemptions; 0 = unlimited. */
  maxUses: number;
  /** Server-maintained successful redemption count. */
  usedCount: number;
  /** ISO datetime — empty means active immediately. */
  startsAt: string;
  /** ISO datetime — empty means no expiry. */
  expiresAt: string;
};

export const SITE_COUPON_KEY = "SITE_COUPON";

export const DEFAULT_SITE_COUPON: SiteCoupon = {
  enabled: false,
  headline: "CERTIFICATION SAVINGS ARE LIVE",
  message: "Save up to 50% on All courses",
  ctaLabel: "Claim offer",
  code: "EMPIRIC50",
  discountLabel: "Up to 50% OFF",
  discountPercent: 50,
  maxUses: 0,
  usedCount: 0,
  startsAt: "",
  expiresAt: "",
};

function asInt(v: unknown, fallback: number) {
  const n = typeof v === "number" ? v : typeof v === "string" ? Number(v) : NaN;
  return Number.isFinite(n) ? Math.trunc(n) : fallback;
}

export function normalizeSiteCoupon(raw: unknown): SiteCoupon {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { ...DEFAULT_SITE_COUPON };
  const o = raw as Record<string, unknown>;
  const percent = Math.min(100, Math.max(0, asInt(o.discountPercent, DEFAULT_SITE_COUPON.discountPercent)));
  return {
    enabled: o.enabled === true,
    headline: typeof o.headline === "string" ? o.headline : DEFAULT_SITE_COUPON.headline,
    message: typeof o.message === "string" ? o.message : DEFAULT_SITE_COUPON.message,
    ctaLabel: typeof o.ctaLabel === "string" && o.ctaLabel ? o.ctaLabel : DEFAULT_SITE_COUPON.ctaLabel,
    code: typeof o.code === "string" ? o.code : DEFAULT_SITE_COUPON.code,
    discountLabel: typeof o.discountLabel === "string" ? o.discountLabel : DEFAULT_SITE_COUPON.discountLabel,
    discountPercent: percent || DEFAULT_SITE_COUPON.discountPercent,
    maxUses: Math.max(0, asInt(o.maxUses, 0)),
    usedCount: Math.max(0, asInt(o.usedCount, 0)),
    startsAt: typeof o.startsAt === "string" ? o.startsAt : "",
    expiresAt: typeof o.expiresAt === "string" ? o.expiresAt : "",
  };
}

/** Public top-bar visibility — active window + remaining uses. */
export function parseSiteCoupon(raw: unknown): SiteCoupon | null {
  const coupon = normalizeSiteCoupon(raw);
  if (!coupon.enabled || !coupon.headline.trim() || !coupon.code.trim()) return null;

  const now = Date.now();
  if (coupon.startsAt) {
    const start = new Date(coupon.startsAt).getTime();
    if (!Number.isNaN(start) && start > now) return null;
  }
  if (coupon.expiresAt) {
    const exp = new Date(coupon.expiresAt).getTime();
    if (!Number.isNaN(exp) && exp < now) return null;
  }
  if (coupon.maxUses > 0 && coupon.usedCount >= coupon.maxUses) return null;

  return coupon;
}

export function formatCouponExpiry(expiresAt: string) {
  if (!expiresAt) return null;
  const d = new Date(expiresAt);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}
