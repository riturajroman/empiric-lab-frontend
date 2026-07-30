export type SiteCoupon = {
  enabled: boolean;
  headline: string;
  message: string;
  ctaLabel: string;
  code: string;
  discountLabel: string;
  /** ISO date string — empty means no expiry. */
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
  expiresAt: "",
};

export function parseSiteCoupon(raw: unknown): SiteCoupon | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const o = raw as Record<string, unknown>;
  const enabled = o.enabled === true;
  const headline = typeof o.headline === "string" ? o.headline.trim() : "";
  const message = typeof o.message === "string" ? o.message.trim() : "";
  const ctaLabel = typeof o.ctaLabel === "string" && o.ctaLabel.trim() ? o.ctaLabel.trim() : "Claim offer";
  const code = typeof o.code === "string" ? o.code.trim() : "";
  const discountLabel = typeof o.discountLabel === "string" ? o.discountLabel.trim() : "";
  const expiresAt = typeof o.expiresAt === "string" ? o.expiresAt.trim() : "";

  if (!enabled || !headline || !code) return null;

  if (expiresAt) {
    const exp = new Date(expiresAt);
    if (!Number.isNaN(exp.getTime()) && exp.getTime() < Date.now()) return null;
  }

  return {
    enabled,
    headline,
    message,
    ctaLabel,
    code,
    discountLabel,
    expiresAt,
  };
}

export function formatCouponExpiry(expiresAt: string) {
  if (!expiresAt) return null;
  const d = new Date(expiresAt);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}
