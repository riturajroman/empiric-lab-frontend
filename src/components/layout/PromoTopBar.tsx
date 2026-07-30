"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, Tag, UserRound } from "lucide-react";
import AuthModal from "@/components/auth/AuthModal";
import CouponClaimModal from "@/components/layout/CouponClaimModal";
import { useSiteAuth } from "@/contexts/SiteAuthContext";
import { parseSiteCoupon, SITE_COUPON_KEY, type SiteCoupon } from "@/lib/site-coupon";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:4000/api/v1";

async function loadCoupon(): Promise<SiteCoupon | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/settings`, { cache: "no-store" });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      success?: boolean;
      data?: { settings?: Record<string, unknown> };
    };
    if (!json.success || !json.data?.settings) return null;
    return parseSiteCoupon(json.data.settings[SITE_COUPON_KEY]);
  } catch {
    return null;
  }
}

/**
 * Sitewide promo / auth strip. Fetches SITE_COUPON live (no Next cache)
 * so admin enable/edit shows on the next refresh without waiting for ISR.
 */
export default function PromoTopBar() {
  const { user, loading, setUser } = useSiteAuth();
  const [coupon, setCoupon] = useState<SiteCoupon | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [couponOpen, setCouponOpen] = useState(false);
  const [pendingClaim, setPendingClaim] = useState(false);

  const refreshCoupon = useCallback(() => {
    void loadCoupon().then(setCoupon);
  }, []);

  useEffect(() => {
    refreshCoupon();
    const onFocus = () => refreshCoupon();
    const onVisible = () => {
      if (document.visibilityState === "visible") refreshCoupon();
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refreshCoupon]);

  if (!coupon) return null;

  function openClaim() {
    if (user) {
      setCouponOpen(true);
      return;
    }
    setPendingClaim(true);
    setAuthOpen(true);
  }

  function openAuth() {
    setPendingClaim(false);
    setAuthOpen(true);
  }

  const displayName = user?.name?.trim() || user?.email?.split("@")[0] || "Account";
  const avatarUrl = user?.avatarUrl?.trim() || "";
  const isAdmin = user?.role === "SUPER_ADMIN" || user?.role === "VIEW_ADMIN";
  const accountHref = isAdmin ? "/admin/dashboard" : "/user-dashboard";

  return (
    <>
      <div className="relative z-50 w-full bg-[#0B1B33] text-white">
        <div className="container flex h-11 items-center justify-between gap-3 sm:h-12">
          <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-secondary-700/20 text-secondary-700 sm:size-7">
              <Tag className="size-3.5 sm:size-4" strokeWidth={2.4} />
            </span>
            <p className="truncate text-[11px] font-semibold tracking-wide sm:text-xs md:text-[13px]">
              <span className="font-bold tracking-[0.06em] uppercase">{coupon.headline}</span>
              {coupon.message ? (
                <>
                  <span className="mx-1.5 hidden text-white/40 sm:inline">·</span>
                  <span className="hidden font-normal text-white/85 sm:inline">{coupon.message}</span>
                </>
              ) : null}
            </p>
            <button
              type="button"
              onClick={openClaim}
              className="ml-1 hidden shrink-0 cursor-pointer rounded-full bg-secondary-700 px-3.5 py-1 text-[11px] font-bold text-white transition hover:brightness-105 sm:inline-flex sm:text-xs"
            >
              {coupon.ctaLabel}
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={openClaim}
              className="inline-flex cursor-pointer rounded-full bg-secondary-700 px-3 py-1 text-[11px] font-bold text-white transition hover:brightness-105 sm:hidden"
            >
              {coupon.ctaLabel}
            </button>

            {loading ? (
              <span className="hidden h-4 w-20 animate-pulse rounded bg-white/10 sm:inline-block" />
            ) : user ? (
              <Link
                href={accountHref}
                className="inline-flex max-w-40 items-center gap-2 rounded-full py-0.5 pl-0.5 pr-1.5 transition hover:bg-white/10 sm:max-w-50"
              >
                <span className="relative size-7 shrink-0 overflow-hidden rounded-full bg-white/15 ring-1 ring-white/20">
                  {avatarUrl ? (
                    <Image src={avatarUrl} alt="" fill sizes="28px" className="object-cover" unoptimized />
                  ) : (
                    <span className="flex size-full items-center justify-center text-white/80">
                      <UserRound className="size-3.5" strokeWidth={2.2} />
                    </span>
                  )}
                </span>
                <span className="hidden truncate text-xs font-semibold sm:inline">{displayName}</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={openAuth}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-white/90 transition hover:text-white"
              >
                Login / Signup
                <ArrowRight className="size-3.5" strokeWidth={2.4} />
              </button>
            )}
          </div>
        </div>
      </div>

      <AuthModal
        open={authOpen}
        onClose={() => {
          setAuthOpen(false);
          setPendingClaim(false);
        }}
        onSuccess={(u) => {
          setUser(u);
          setAuthOpen(false);
          if (pendingClaim) {
            setPendingClaim(false);
            setCouponOpen(true);
          }
        }}
      />

      <CouponClaimModal open={couponOpen} coupon={coupon} onClose={() => setCouponOpen(false)} />
    </>
  );
}
