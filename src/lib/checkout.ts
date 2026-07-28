/**
 * Razorpay Checkout.js loader + launcher (plan Section 14A — Razorpay confirmed
 * as the payment gateway). Loaded lazily (only when a purchase is actually
 * attempted) so it never touches the marketing site's existing pages/bundles —
 * this file is only ever imported from `frontend/src/app/user-dashboard/**`.
 */
import { userOrders, type DashboardOrder, type OrderItemType } from "@/lib/user-dashboard-api";
import { ApiRequestError } from "@/lib/api";

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => { open: () => void };
  }
}

type RazorpaySuccessResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description?: string;
  order_id: string;
  prefill?: { name?: string; email?: string; contact?: string };
  theme?: { color?: string };
  handler: (response: RazorpaySuccessResponse) => void;
  modal?: { ondismiss?: () => void };
};

const CHECKOUT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

let scriptPromise: Promise<void> | null = null;

function loadCheckoutScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("Checkout can only run in the browser"));
  if (window.Razorpay) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = CHECKOUT_SRC;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error("Could not load the payment widget. Please check your connection and try again."));
    };
    document.body.appendChild(script);
  });
  return scriptPromise;
}

export class CheckoutCancelledError extends Error {
  constructor() {
    super("Payment was cancelled.");
  }
}

/**
 * Full purchase flow for one item: creates the Order (+ Razorpay order) on the
 * backend, opens Checkout for paid items, verifies+confirms on success, and
 * resolves with the final PAID order. Free items (amount 0, e.g. most
 * webinars) never open the widget — the backend auto-confirms them and this
 * resolves immediately.
 */
export async function purchaseItem(params: {
  itemType: OrderItemType;
  itemId: string;
  prefill?: { name?: string; email?: string };
}): Promise<DashboardOrder> {
  const { order, payment } = await userOrders.create({ itemType: params.itemType, itemId: params.itemId });

  if (payment.provider === "free") {
    return (payment.order as DashboardOrder) ?? order;
  }

  if (payment.provider !== "razorpay") {
    throw new ApiRequestError({ code: "PAYMENT_NOT_CONFIGURED", message: "Payments are not configured yet. Please try again later or contact support." });
  }

  const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
  if (!keyId) {
    throw new ApiRequestError({ code: "PAYMENT_NOT_CONFIGURED", message: "Payments are not configured yet. Please try again later or contact support." });
  }

  await loadCheckoutScript();

  const razorpayOrderId = payment.clientPayload.razorpayOrderId as string;
  const amount = payment.clientPayload.amount as number;
  const currency = (payment.clientPayload.currency as string) ?? "INR";

  return new Promise<DashboardOrder>((resolve, reject) => {
    const rzp = new window.Razorpay!({
      key: keyId,
      amount,
      currency,
      name: "EmpiricLab",
      description: params.itemType === "COURSE" ? "Course enrollment" : "Webinar registration",
      order_id: razorpayOrderId,
      prefill: params.prefill,
      theme: { color: "#00438E" },
      handler: (response) => {
        userOrders
          .confirm(order.id, {
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
          })
          .then(resolve)
          .catch(reject);
      },
      modal: {
        ondismiss: () => reject(new CheckoutCancelledError()),
      },
    });
    rzp.open();
  });
}
