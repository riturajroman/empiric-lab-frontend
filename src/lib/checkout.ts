/**
 * Razorpay Checkout.js loader + launcher.
 */
import { userOrders, type DashboardOrder, type OrderItemType } from "@/lib/user-dashboard-api";
import { ApiRequestError } from "@/lib/api";

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => {
      open: () => void;
      on: (event: string, handler: (response: unknown) => void) => void;
    };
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

export class CheckoutFailedError extends Error {
  constructor(message = "Payment failed.") {
    super(message);
  }
}

/**
 * Full purchase flow for one item: creates the Order (+ Razorpay order) on the
 * backend, opens Checkout for paid items, verifies+confirms on success, and
 * resolves with the final PAID order.
 */
export async function purchaseItem(params: {
  itemType: OrderItemType;
  itemId: string;
  quantity?: number;
  batchId?: string;
  couponCode?: string;
  customerGstin?: string;
  companyName?: string;
  prefill?: { name?: string; email?: string; contact?: string };
}): Promise<DashboardOrder> {
  const { order, payment } = await userOrders.create({
    itemType: params.itemType,
    itemId: params.itemId,
    quantity: params.quantity,
    batchId: params.batchId,
    couponCode: params.couponCode,
    customerGstin: params.customerGstin,
    companyName: params.companyName,
  });

  if (payment.provider === "free") {
    return (payment.order as DashboardOrder) ?? order;
  }

  if (payment.provider !== "razorpay") {
    throw new ApiRequestError({
      code: "PAYMENT_NOT_CONFIGURED",
      message: "Payments are not configured yet. Please try again later or contact support.",
    });
  }

  const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
  if (!keyId) {
    throw new ApiRequestError({
      code: "PAYMENT_NOT_CONFIGURED",
      message: "Payments are not configured yet. Please try again later or contact support.",
    });
  }

  await loadCheckoutScript();

  const razorpayOrderId = payment.clientPayload.razorpayOrderId as string;
  const amount = payment.clientPayload.amount as number;
  const currency = (payment.clientPayload.currency as string) ?? "INR";

  return new Promise<DashboardOrder>((resolve, reject) => {
    let settled = false;
    let paymentFailed = false;

    const settle = (fn: () => void) => {
      if (settled) return;
      settled = true;
      fn();
    };

    const rzp = new window.Razorpay!({
      key: keyId,
      amount,
      currency,
      name: "EmpiricLab",
      description: params.itemType === "COURSE" ? "Course enrollment" : "Webinar registration",
      order_id: razorpayOrderId,
      prefill: {
        name: params.prefill?.name,
        email: params.prefill?.email,
        contact: params.prefill?.contact,
      },
      theme: { color: "#00438E" },
      handler: (response) => {
        settle(() => {
          userOrders
            .confirm(order.id, {
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            })
            .then(resolve)
            .catch(reject);
        });
      },
      modal: {
        ondismiss: () => {
          settle(() => {
            if (paymentFailed) {
              void userOrders.fail(order.id, { reason: "payment_failed" }).catch(() => undefined);
              reject(new CheckoutFailedError("Payment failed. Please try again."));
              return;
            }
            void userOrders.cancel(order.id, { reason: "checkout_dismissed" }).catch(() => undefined);
            reject(new CheckoutCancelledError());
          });
        },
      },
    });

    rzp.on("payment.failed", (response) => {
      paymentFailed = true;
      void userOrders.fail(order.id, { reason: "payment_failed", response }).catch(() => undefined);
      settle(() => reject(new CheckoutFailedError("Payment failed. Please try again.")));
    });

    rzp.open();
  });
}
