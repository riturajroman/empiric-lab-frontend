/**
 * Guest checkout cart — survives AuthModal login, then merges into the session user.
 */
export type CheckoutCartItem = {
  courseId: string;
  courseSlug: string;
  categorySlug: string;
  batchId: string;
  quantity: number;
  unitPrice: number;
  originalPrice: number;
  title: string;
  batchLabel?: string;
  couponCode?: string;
};

const CART_KEY = "el_checkout_cart";
const CLAIMED_COUPON_KEY = "el_claimed_coupon";

export function saveCheckoutCart(item: CheckoutCartItem) {
  if (typeof window === "undefined") return;
  localStorage.setItem(CART_KEY, JSON.stringify(item));
}

export function loadCheckoutCart(): CheckoutCartItem | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CheckoutCartItem;
    if (!parsed?.courseId || !parsed?.batchId) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearCheckoutCart() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(CART_KEY);
}

export function updateCheckoutCart(patch: Partial<CheckoutCartItem>) {
  const current = loadCheckoutCart();
  if (!current) return null;
  const next = { ...current, ...patch };
  saveCheckoutCart(next);
  return next;
}

export function saveClaimedCouponCode(code: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(CLAIMED_COUPON_KEY, code.trim().toUpperCase());
}

export function loadClaimedCouponCode(): string {
  if (typeof window === "undefined") return "";
  return (localStorage.getItem(CLAIMED_COUPON_KEY) || "").trim().toUpperCase();
}
