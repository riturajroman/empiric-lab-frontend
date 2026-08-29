"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Building2, Loader2, Minus, Plus, Tag } from "lucide-react";
import AuthModal from "@/components/auth/AuthModal";
import { useToast } from "@/components/admin/Toast";
import { useSiteAuth } from "@/contexts/SiteAuthContext";
import {
  clearCheckoutCart,
  loadCheckoutCart,
  saveCheckoutCart,
  updateCheckoutCart,
  type CheckoutCartItem,
} from "@/lib/checkout-cart";
import {
  purchaseItem,
  CheckoutCancelledError,
  CheckoutFailedError,
} from "@/lib/checkout";
import { apiPost, ApiRequestError } from "@/lib/api";
import { initiateCheckoutAuth, verifySignupOtp } from "@/lib/auth-client";

type CouponValidateResult = {
  valid: boolean;
  code: string;
  discountPercent: number;
  discountAmount: number;
  finalAmount: number;
  message: string;
};

export default function CheckoutClient() {
  const router = useRouter();
  const toast = useToast();
  const { user, loading, setUser, logout } = useSiteAuth();
  const [cart, setCart] = useState<CheckoutCartItem | null>(() =>
    loadCheckoutCart(),
  );
  const [authOpen, setAuthOpen] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [couponResult, setCouponResult] = useState<CouponValidateResult | null>(
    null,
  );
  const [applying, setApplying] = useState(false);
  const [paying, setPaying] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [error, setError] = useState("");
  const [wantGstInvoice, setWantGstInvoice] = useState(false);
  const [customerGstin, setCustomerGstin] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [guest, setGuest] = useState({ name: "", email: "", phone: "" });
  const [guestStep, setGuestStep] = useState<"details" | "otp">("details");
  const [guestCode, setGuestCode] = useState("");
  const [guestBusy, setGuestBusy] = useState(false);
  const [guestCheckout, setGuestCheckout] = useState(false);
  const [purchaseDone, setPurchaseDone] = useState(false);
  const [loginIn, setLoginIn] = useState(5);

  useEffect(() => {
    if (!purchaseDone) return;
    if (loginIn <= 0) {
      router.push("/user-dashboard/login?credentials=sent");
      return;
    }
    const t = window.setTimeout(() => setLoginIn((n) => n - 1), 1000);
    return () => window.clearTimeout(t);
  }, [purchaseDone, loginIn, router]);

  const subtotal = useMemo(() => {
    if (!cart) return 0;
    return cart.unitPrice * cart.quantity;
  }, [cart]);

  const discount = couponResult?.valid ? couponResult.discountAmount : 0;
  const taxableAmount = Math.max(0, subtotal - discount);
  const gstAmount = Math.round((taxableAmount * 18) / 100);
  const total = taxableAmount + gstAmount;
  const busy = paying || redirecting || purchaseDone;

  async function applyCoupon() {
    if (!cart || !couponInput.trim()) return;
    setApplying(true);
    setError("");
    try {
      const result = await apiPost<CouponValidateResult>("/coupons/validate", {
        code: couponInput.trim(),
        quantity: cart.quantity,
        unitPrice: cart.unitPrice,
        courseId: cart.courseId,
      });
      setCouponResult(result);
      if (result.valid) {
        updateCheckoutCart({ couponCode: result.code });
        setCart((c) => (c ? { ...c, couponCode: result.code } : c));
        toast.success(result.message || "Coupon applied.");
      } else {
        toast.error(result.message || "Invalid coupon.");
      }
    } catch (err) {
      setCouponResult(null);
      const msg =
        err instanceof ApiRequestError
          ? err.message
          : "Could not validate coupon.";
      setError(msg);
      toast.error(msg);
    } finally {
      setApplying(false);
    }
  }

  function setQty(next: number) {
    if (!cart || busy) return;
    const quantity = Math.max(1, next);
    const updated = { ...cart, quantity };
    saveCheckoutCart(updated);
    setCart(updated);
    setCouponResult(null);
  }

  async function verifyGuestEmail() {
    if (!guest.name.trim() || !guest.email.trim() || !guest.phone.trim()) {
      const msg = "Enter your name, email, and phone to continue as a guest.";
      setError(msg);
      toast.error(msg);
      return;
    }
    setGuestBusy(true);
    setError("");
    try {
      const result = await initiateCheckoutAuth({
        name: guest.name.trim(),
        email: guest.email.trim(),
        phone: guest.phone.trim(),
      });

      if (!result.requiresOtp && result.user) {
        // Existing user: populate correct registered name from database
        const correctName = result.user.name || guest.name.trim();
        const correctPhone = result.user.phone || guest.phone.trim();
        setGuest({
          name: correctName,
          email: result.user.email,
          phone: correctPhone,
        });
        setUser(result.user);
        setGuestCheckout(true);
        toast.success(`Welcome back, ${correctName}! Ready for payment.`);
      } else {
        // New user: verify OTP to confirm email
        setGuestStep("otp");
        toast.success("We sent a verification code to your email.");
      }
    } catch (err) {
      const msg =
        err instanceof ApiRequestError
          ? err.message
          : "Could not process your details.";
      setError(msg);
      toast.error(msg);
    } finally {
      setGuestBusy(false);
    }
  }

  async function confirmGuestOtp() {
    if (guestCode.length !== 6) return;
    setGuestBusy(true);
    setError("");
    try {
      const data = await verifySignupOtp({
        name: guest.name.trim(),
        email: guest.email.trim(),
        phone: guest.phone.trim(),
        code: guestCode,
        issueSession: true,
        guestCheckout: true,
      });
      if (data.user) {
        const u = data.user;
        setUser(u);
        setGuest((prev) => ({
          ...prev,
          name: u.name || prev.name,
          email: u.email,
          phone: u.phone || prev.phone,
        }));
      }
      setGuestCheckout(true);
      toast.success(
        "Email verified. Complete payment below — login details are sent after purchase.",
      );
    } catch (err) {
      const msg =
        err instanceof ApiRequestError
          ? err.message
          : "Invalid or expired code.";
      setError(msg);
      toast.error(msg);
    } finally {
      setGuestBusy(false);
    }
  }

  async function pay() {
    if (!cart || !user) {
      if (!user) {
        const msg = "Verify your email or log in to complete payment.";
        setError(msg);
        toast.error(msg);
      }
      return;
    }
    if (busy) return;
    setPaying(true);
    setError("");
    try {
      const gstinToPass =
        wantGstInvoice && customerGstin.trim()
          ? customerGstin.trim().toUpperCase()
          : undefined;
      const companyToPass =
        wantGstInvoice && companyName.trim()
          ? companyName.trim()
          : undefined;

      const order = await purchaseItem({
        itemType: "COURSE",
        itemId: cart.courseId,
        quantity: cart.quantity,
        batchId: cart.batchId,
        couponCode: couponResult?.valid ? couponResult.code : cart.couponCode,
        customerGstin: gstinToPass,
        companyName: companyToPass,
        prefill: {
          name: user.name || undefined,
          email: user.email,
          contact: user.phone || undefined,
        },
      });
      clearCheckoutCart();
      if (guestCheckout) {
        setPurchaseDone(true);
        setPaying(false);
        try {
          await logout();
        } catch {
          setUser(null);
        }
        return;
      }
      setRedirecting(true);
      toast.success("Payment successful! Taking you to your order…");
      router.push(`/user-dashboard/orders/${order.id}`);
      // Keep redirecting=true so the button stays blocked until navigation completes.
    } catch (err) {
      if (err instanceof CheckoutCancelledError) {
        const msg = "Payment was cancelled. You can try again when ready.";
        setError(msg);
        toast.error(msg);
      } else if (err instanceof CheckoutFailedError) {
        const msg = err.message || "Payment failed. Please try again.";
        setError(msg);
        toast.error(msg);
      } else {
        const msg =
          err instanceof ApiRequestError
            ? err.message
            : "Payment failed. Please try again.";
        setError(msg);
        toast.error(msg);
      }
      setPaying(false);
      setRedirecting(false);
    }
  }

  return (
    <>
      <div className="container py-10 sm:py-14">
        <h1 className="font-heading text-2xl font-bold text-[#0B1B33] sm:text-3xl">
          Checkout
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Review your batch, apply a coupon, and complete payment securely.
        </p>

        {!cart ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center">
            <p className="text-slate-600">Your cart is empty.</p>
            <Link
              href="/"
              className="mt-4 inline-flex font-semibold text-primary-700 hover:underline"
            >
              Browse courses
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-xs font-bold tracking-wide text-slate-400 uppercase">
                Course
              </p>
              <h2 className="mt-1 font-heading text-xl font-bold text-[#0B1B33]">
                {cart.title}
              </h2>
              {cart.batchLabel ? (
                <p className="mt-2 text-sm text-slate-600">
                  Batch: {cart.batchLabel}
                </p>
              ) : null}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6">
                <div>
                  <p className="text-sm text-slate-500">
                    {cart.originalPrice && cart.originalPrice > cart.unitPrice
                      ? "Early Bird Price"
                      : "Unit price"}
                  </p>
                  <p className="font-heading text-2xl font-bold text-[#0B1B33]">
                    ₹{cart.unitPrice.toLocaleString("en-IN")}
                  </p>
                  {cart.originalPrice && cart.originalPrice > cart.unitPrice ? (
                    <div className="mt-1 flex items-center gap-2">
                      <p className="text-sm font-semibold text-slate-400 line-through">
                        ₹{cart.originalPrice.toLocaleString("en-IN")}
                      </p>
                      <span className="rounded-full bg-[#5995e7] px-2 py-0.5 text-[11px] font-bold text-white">
                        {Math.round(
                          (1 - cart.unitPrice / cart.originalPrice) * 100,
                        )}
                        % OFF · Early Bird
                      </span>
                    </div>
                  ) : null}
                </div>
                <div className="inline-flex h-11 items-center overflow-hidden rounded-xl border border-slate-300 bg-white">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={busy}
                    onClick={() => setQty(cart.quantity - 1)}
                    className="flex h-full cursor-pointer items-center border-r border-slate-300 px-3 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Minus className="size-4" />
                  </button>
                  <span className="min-w-12 text-center font-heading text-lg font-bold">
                    {cart.quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={busy}
                    onClick={() => setQty(cart.quantity + 1)}
                    className="flex h-full cursor-pointer items-center border-l border-slate-300 px-3 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Plus className="size-4" />
                  </button>
                </div>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-6">
                <label className="flex items-center gap-2 text-sm font-semibold text-[#0B1B33]">
                  <Tag className="size-4 text-secondary-700" />
                  Coupon code
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    value={couponInput}
                    disabled={busy || Boolean(couponResult?.valid)}
                    onChange={(e) =>
                      setCouponInput(e.target.value.toUpperCase())
                    }
                    placeholder="Enter code"
                    className="h-11 flex-1 rounded-xl border border-slate-300 px-3 text-sm uppercase outline-none focus:border-primary-700 disabled:opacity-60"
                  />
                  {couponResult?.valid ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        setCouponResult(null);
                        setCouponInput("");
                        updateCheckoutCart({ couponCode: undefined });
                        setCart((c) =>
                          c ? { ...c, couponCode: undefined } : c,
                        );
                      }}
                      className="h-11 cursor-pointer rounded-xl border border-red-300 px-4 text-sm font-bold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={applying || busy || !couponInput.trim()}
                      onClick={() => void applyCoupon()}
                      className="h-11 cursor-pointer rounded-xl bg-primary-700 px-4 text-sm font-bold text-white hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {applying ? "…" : "Apply"}
                    </button>
                  )}
                </div>
                {couponResult ? (
                  <p
                    className={`mt-2 text-sm ${couponResult.valid ? "text-green-700" : "text-red-600"}`}
                  >
                    {couponResult.message}
                  </p>
                ) : null}
              </div>

              {/* Business / GST Invoice Details (Optional) */}
              <div className="mt-6 border-t border-slate-100 pt-6">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="toggle-gst-invoice"
                    className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#0B1B33]"
                  >
                    <input
                      id="toggle-gst-invoice"
                      type="checkbox"
                      checked={wantGstInvoice}
                      onChange={(e) => setWantGstInvoice(e.target.checked)}
                      className="size-4 rounded border-slate-300 text-primary-700 focus:ring-primary-700 cursor-pointer"
                    />
                    <span className="flex items-center gap-1.5">
                      <Building2 className="size-4 text-primary-700" />
                      Add GST / Company details for Tax Invoice
                    </span>
                  </label>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                    Optional
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500 pl-6.5">
                  Claim Input Tax Credit (ITC) or employer reimbursement with your GSTIN.
                </p>

                {wantGstInvoice ? (
                  <div className="mt-4 grid grid-cols-1 gap-3.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5 sm:col-span-2">
                      <label
                        htmlFor="checkout-company-name"
                        className="text-xs font-semibold text-slate-700"
                      >
                        Company / Organization Name{" "}
                        <span className="font-normal text-slate-400">
                          (Optional)
                        </span>
                      </label>
                      <input
                        id="checkout-company-name"
                        value={companyName}
                        disabled={busy}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="e.g. Acme Technologies Pvt Ltd"
                        className="h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-primary-700 focus:ring-1 focus:ring-primary-700 disabled:opacity-60"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5 sm:col-span-2">
                      <label
                        htmlFor="checkout-customer-gstin"
                        className="text-xs font-semibold text-slate-700"
                      >
                        Customer GSTIN Number{" "}
                        <span className="font-normal text-slate-400">
                          (15-digit Tax ID, Optional)
                        </span>
                      </label>
                      <input
                        id="checkout-customer-gstin"
                        value={customerGstin}
                        disabled={busy}
                        maxLength={15}
                        onChange={(e) =>
                          setCustomerGstin(
                            e.target.value
                              .toUpperCase()
                              .replace(/[^A-Z0-9]/g, "")
                              .slice(0, 15),
                          )
                        }
                        placeholder="e.g. 36AAFFE9946G1Z3"
                        className="h-11 rounded-xl border border-slate-300 bg-white px-3 font-mono text-sm tracking-wider uppercase outline-none focus:border-primary-700 focus:ring-1 focus:ring-primary-700 disabled:opacity-60"
                      />
                      <p className="text-[11px] text-slate-500">
                        Your GSTIN will be printed on the official PDF tax invoice under the Billed-To section.
                      </p>
                    </div>
                  </div>
                ) : null}
              </div>

              {!user && !loading ? (
                <div className="mt-6 border-t border-slate-100 pt-6">
                  <p className="text-sm font-semibold text-[#0B1B33]">
                    Guest checkout
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    New here? Verify your email, then pay. Login details are
                    emailed after a successful purchase.
                  </p>
                  {guestStep === "details" ? (
                    <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="checkout-guest-name"
                          className="text-xs font-semibold text-slate-700"
                        >
                          Full name <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="checkout-guest-name"
                          value={guest.name}
                          onChange={(e) =>
                            setGuest((p) => ({ ...p, name: e.target.value }))
                          }
                          placeholder="Enter your full name"
                          className="h-11 rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-primary-700 focus:ring-1 focus:ring-primary-700"
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="checkout-guest-phone"
                          className="text-xs font-semibold text-slate-700"
                        >
                          Phone number <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="checkout-guest-phone"
                          type="tel"
                          inputMode="numeric"
                          pattern="[0-9]{7,15}"
                          minLength={7}
                          maxLength={15}
                          value={guest.phone}
                          onChange={(e) =>
                            setGuest((p) => ({
                              ...p,
                              phone: e.target.value
                                .replace(/\D/g, "")
                                .slice(0, 15),
                            }))
                          }
                          placeholder="Enter your phone number"
                          className="h-11 rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-primary-700 focus:ring-1 focus:ring-primary-700"
                        />
                      </div>
                      <div className="flex flex-col gap-1.5 sm:col-span-2">
                        <label
                          htmlFor="checkout-guest-email"
                          className="text-xs font-semibold text-slate-700"
                        >
                          Email address <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="checkout-guest-email"
                          type="email"
                          value={guest.email}
                          onChange={(e) =>
                            setGuest((p) => ({ ...p, email: e.target.value }))
                          }
                          placeholder="Enter your email id"
                          className="h-11 rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-primary-700 focus:ring-1 focus:ring-primary-700"
                        />
                      </div>
                      <button
                        type="button"
                        disabled={guestBusy}
                        onClick={() => void verifyGuestEmail()}
                        className="mt-1 h-11 cursor-pointer rounded-xl bg-primary-700 px-4 text-sm font-bold text-white hover:brightness-105 disabled:opacity-60 sm:col-span-2"
                      >
                        {guestBusy ? "Sending…" : "Verify email"}
                      </button>
                    </div>
                  ) : (
                    <div className="mt-4 flex flex-col gap-3">
                      <label
                        htmlFor="checkout-guest-otp"
                        className="text-sm text-slate-600"
                      >
                        Enter the 6-digit verification code sent to{" "}
                        <span className="font-semibold text-slate-900">
                          {guest.email}
                        </span>
                      </label>
                      <input
                        id="checkout-guest-otp"
                        value={guestCode}
                        onChange={(e) =>
                          setGuestCode(
                            e.target.value.replace(/\D/g, "").slice(0, 6),
                          )
                        }
                        placeholder="123456"
                        maxLength={6}
                        className="h-11 rounded-xl border border-slate-300 px-3 text-center text-lg font-semibold tracking-[0.4em] outline-none focus:border-primary-700 focus:ring-1 focus:ring-primary-700"
                      />
                      <button
                        type="button"
                        disabled={guestBusy || guestCode.length !== 6}
                        onClick={() => void confirmGuestOtp()}
                        className="h-11 cursor-pointer rounded-xl bg-primary-700 px-4 text-sm font-bold text-white hover:brightness-105 disabled:opacity-60"
                      >
                        {guestBusy ? "Verifying…" : "Confirm email"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setGuestStep("details");
                          setGuestCode("");
                        }}
                        className="cursor-pointer text-xs font-semibold text-slate-500 hover:underline"
                      >
                        Change email
                      </button>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => setAuthOpen(true)}
                    className="mt-3 cursor-pointer text-sm font-semibold text-primary-700 hover:underline"
                  >
                    Already have an account? Log in
                  </button>
                </div>
              ) : null}

              {guestCheckout ? (
                <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
                  Email verified. Complete payment below. We&apos;ll email your
                  login ID, password, and course details after purchase.
                </p>
              ) : null}
            </section>

            <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="font-heading text-lg font-bold text-[#0B1B33]">
                Order summary
              </h3>
              <dl className="mt-4 space-y-2.5 text-sm">
                {cart.originalPrice && cart.originalPrice > cart.unitPrice ? (
                  <>
                    <div className="flex justify-between text-slate-600">
                      <dt>Course Price</dt>
                      <dd className="font-medium text-[#0B1B33]">
                        ₹
                        {(cart.originalPrice * cart.quantity).toLocaleString(
                          "en-IN",
                        )}
                      </dd>
                    </div>
                    <div className="flex justify-between text-[#5995e7]">
                      <dt className="flex items-center gap-1">
                        🔥 Early Bird Discount
                      </dt>
                      <dd className="font-medium">
                        -₹
                        {(
                          (cart.originalPrice - cart.unitPrice) *
                          cart.quantity
                        ).toLocaleString("en-IN")}
                      </dd>
                    </div>
                    <div className="flex justify-between text-slate-600 border-t border-slate-100/60 pt-1">
                      <dt>Subtotal</dt>
                      <dd className="font-medium text-[#0B1B33]">
                        ₹{subtotal.toLocaleString("en-IN")}
                      </dd>
                    </div>
                  </>
                ) : (
                  <div className="flex justify-between text-slate-600">
                    <dt>Course fee (Subtotal)</dt>
                    <dd className="font-medium text-[#0B1B33]">
                      ₹{subtotal.toLocaleString("en-IN")}
                    </dd>
                  </div>
                )}
                {discount > 0 ? (
                  <div className="flex justify-between text-green-700">
                    <dt>Coupon discount</dt>
                    <dd className="font-medium">
                      -₹{discount.toLocaleString("en-IN")}
                    </dd>
                  </div>
                ) : null}
                {discount > 0 ? (
                  <div className="flex justify-between text-slate-600 border-t border-slate-100/60 pt-1">
                    <dt>Taxable amount</dt>
                    <dd className="font-medium text-[#0B1B33]">
                      ₹{taxableAmount.toLocaleString("en-IN")}
                    </dd>
                  </div>
                ) : null}
                <div className="flex justify-between text-slate-600">
                  <dt className="flex items-center gap-1.5">
                    <span>GST (18%)</span>
                    <span className="inline-flex items-center rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                      SAC 9992
                    </span>
                  </dt>
                  <dd className="font-medium text-[#0B1B33]">
                    +₹{gstAmount.toLocaleString("en-IN")}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-3 font-heading text-lg font-bold text-[#0B1B33]">
                  <dt>Total payable</dt>
                  <dd>₹{total.toLocaleString("en-IN")}</dd>
                </div>
              </dl>
              <div className="mt-3.5 space-y-1.5 rounded-xl border border-slate-200/80 bg-slate-50 p-3 text-xs text-slate-600">
                <div className="flex items-center justify-between text-[11px] font-medium text-slate-700">
                  <span>Empiric GSTIN:</span>
                  <span className="font-mono font-bold text-[#0B1B33]">
                    36AAFFE9946G1Z3
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-500">
                  18% GST (SAC 999293 — Commercial Training &amp; Coaching).
                  Official tax invoice is generated upon payment.
                </p>
                {wantGstInvoice && customerGstin.trim() ? (
                  <div className="flex items-center justify-between border-t border-slate-200/80 pt-1.5 text-[11px] font-semibold text-emerald-700">
                    <span>Billed GSTIN:</span>
                    <span className="font-mono uppercase">
                      {customerGstin.trim().toUpperCase()}
                    </span>
                  </div>
                ) : null}
              </div>

              {error ? (
                <p className="mt-4 text-sm text-red-600">{error}</p>
              ) : null}

              <button
                type="button"
                disabled={busy || !cart || !user}
                onClick={() => void pay()}
                className="mt-5 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-secondary-700 text-base font-bold text-white transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {redirecting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Redirecting…
                  </>
                ) : paying ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Processing…
                  </>
                ) : user ? (
                  "Continue to Secure Payment"
                ) : (
                  "Verify email to pay"
                )}
              </button>
              <p className="mt-3 text-center text-xs text-slate-400">
                Secure checkout powered by Razorpay
              </p>
            </aside>
          </div>
        )}
      </div>

      {purchaseDone ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#040B16]/45 backdrop-blur-[2px]">
          <div className="mx-4 flex max-w-md flex-col items-center rounded-2xl bg-white px-8 py-7 text-center shadow-xl">
            <p className="font-heading text-lg font-bold text-[#0B1B33]">
              Payment successful
            </p>
            <p className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
              We sent your <span className="font-semibold">login ID</span> and a{" "}
              <span className="font-semibold">temporary password</span> to your
              email, along with your invoice and course details. Check your
              inbox, then sign in.
            </p>
            <p className="mt-3 text-sm text-slate-500">
              Redirecting to login in {loginIn}s…
            </p>
            <Link
              href="/user-dashboard/login?credentials=sent"
              className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-xl bg-primary-700 text-sm font-bold text-white hover:brightness-105"
            >
              Go to login now
            </Link>
          </div>
        </div>
      ) : null}

      {redirecting ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#040B16]/45 backdrop-blur-[2px]">
          <div className="mx-4 flex max-w-sm flex-col items-center rounded-2xl bg-white px-8 py-7 text-center shadow-xl">
            <Loader2 className="size-8 animate-spin text-primary-700" />
            <p className="mt-4 font-heading text-lg font-bold text-[#0B1B33]">
              Payment successful
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Opening your order dashboard…
            </p>
          </div>
        </div>
      ) : null}

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        intent="checkout"
        onSuccess={(u, meta) => {
          setUser(u);
          setAuthOpen(false);
          if (meta?.guestCheckout) setGuestCheckout(true);
        }}
      />
    </>
  );
}
